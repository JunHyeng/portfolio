package com.akin.portfolio.domain.upload;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import com.akin.portfolio.global.error.BusinessException;
import com.akin.portfolio.global.error.ErrorCode;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;
import org.junit.jupiter.api.Test;
import org.springframework.mock.web.MockMultipartFile;

/** 업로드 검사 규칙 — 저장소는 가짜로 (DB·스프링·네트워크 없이) */
class UploadServiceTest {

	static final byte[] JPG = bytes(0xFF, 0xD8, 0xFF, 0xE0, 0, 0x10);
	static final byte[] PNG = bytes(0x89, 'P', 'N', 'G', 0x0D, 0x0A, 0x1A, 0x0A, 0, 0);
	static final byte[] WEBP = bytes('R', 'I', 'F', 'F', 0x24, 0, 0, 0, 'W', 'E', 'B', 'P', 'V', 'P', '8', ' ');
	static final byte[] PDF = "%PDF-1.7\n%âãÏÓ\n".getBytes(StandardCharsets.ISO_8859_1);
	static final byte[] GIF = "GIF89a....".getBytes(StandardCharsets.US_ASCII);
	static final byte[] SVG = "<svg xmlns=\"http://www.w3.org/2000/svg\"><script>alert(1)</script></svg>"
			.getBytes(StandardCharsets.UTF_8);

	static byte[] bytes(int... values) {
		byte[] result = new byte[values.length];
		for (int i = 0; i < values.length; i++) {
			result[i] = (byte) values[i];
		}
		return result;
	}

	/** 받은 값을 기록만 하는 가짜 저장소 */
	static final class RecordingStorage implements FileStorage {
		final List<String> calls = new ArrayList<>();
		RuntimeException failWith;

		@Override
		public String store(FileKind kind, FileKind.Format format, String name, byte[] bytes) {
			if (failWith != null) {
				throw failWith;
			}
			calls.add(kind + "/" + format + "/" + name + "/" + bytes.length);
			return "https://files.example/" + name + "." + format.extension();
		}
	}

	private final RecordingStorage storage = new RecordingStorage();
	private final UploadService service = new UploadService(storage);

	private static MockMultipartFile file(String name, String contentType, byte[] content) {
		return new MockMultipartFile("file", name, contentType, content);
	}

	private static ErrorCode codeOf(Runnable action) {
		try {
			action.run();
		} catch (BusinessException e) {
			return e.getErrorCode();
		}
		throw new AssertionError("BusinessException이 나와야 합니다");
	}

	@Test
	void 이미지는_jpg_png_webp를_파일_서명으로_판별해_저장한다() {
		assertThat(service.upload(FileKind.IMAGE, file("a.jpg", "image/jpeg", JPG)).url()).endsWith(".jpg");
		assertThat(service.upload(FileKind.IMAGE, file("b.png", "image/png", PNG)).url()).endsWith(".png");
		assertThat(service.upload(FileKind.IMAGE, file("c.webp", "image/webp", WEBP)).url()).endsWith(".webp");

		assertThat(storage.calls).hasSize(3).allSatisfy(call -> assertThat(call).startsWith("IMAGE/"));
	}

	@Test
	void 확장자와_Content_Type은_믿지_않는다() {
		// 이름·형식은 png인데 내용은 jpg → jpg로 저장
		assertThat(service.upload(FileKind.IMAGE, file("photo.png", "image/png", JPG)).url()).endsWith(".jpg");
		// 이름·형식은 jpg인데 내용은 svg → 거부
		assertThat(codeOf(() -> service.upload(FileKind.IMAGE, file("x.jpg", "image/jpeg", SVG))))
				.isEqualTo(ErrorCode.INVALID_FILE);
	}

	@Test
	void 받지_않는_이미지_형식은_400과_안내() {
		for (byte[] content : List.of(GIF, SVG, PDF)) {
			assertThatThrownBy(() -> service.upload(FileKind.IMAGE, file("x", "image/png", content)))
					.isInstanceOf(BusinessException.class)
					.hasMessage("jpg·png·webp 이미지만 올릴 수 있습니다.");
		}
		assertThat(storage.calls).isEmpty();
	}

	@Test
	void 이력서는_PDF만() {
		assertThat(service.upload(FileKind.RESUME, file("cv.pdf", "application/pdf", PDF)).url()).endsWith(".pdf");
		assertThatThrownBy(() -> service.upload(FileKind.RESUME, file("cv.pdf", "application/pdf", JPG)))
				.isInstanceOf(BusinessException.class)
				.hasMessage("PDF 파일만 올릴 수 있습니다.");
	}

	@Test
	void 빈_파일이나_파일이_없으면_400() {
		assertThat(codeOf(() -> service.upload(FileKind.IMAGE, file("a.jpg", "image/jpeg", new byte[0]))))
				.isEqualTo(ErrorCode.INVALID_FILE);
		assertThat(codeOf(() -> service.upload(FileKind.IMAGE, null))).isEqualTo(ErrorCode.INVALID_FILE);
	}

	@Test
	void 크기는_5MB까지_되고_넘으면_413() {
		byte[] exact = Arrays.copyOf(PDF, (int) UploadService.MAX_BYTES);
		assertThat(service.upload(FileKind.RESUME, file("a.pdf", "application/pdf", exact)).url()).isNotBlank();

		byte[] over = Arrays.copyOf(PDF, (int) UploadService.MAX_BYTES + 1);
		assertThat(codeOf(() -> service.upload(FileKind.RESUME, file("b.pdf", "application/pdf", over))))
				.isEqualTo(ErrorCode.FILE_TOO_LARGE);
	}

	@Test
	void 저장_이름은_원래_이름이_아니라_매번_다른_무작위_값() {
		String first = service.upload(FileKind.IMAGE, file("../../etc/passwd.jpg", "image/jpeg", JPG)).url();
		String second = service.upload(FileKind.IMAGE, file("../../etc/passwd.jpg", "image/jpeg", JPG)).url();

		assertThat(first).doesNotContain("passwd").doesNotContain("..").isNotEqualTo(second)
				.matches("https://files\\.example/[0-9a-f-]{36}\\.jpg");
	}

	@Test
	void 저장소가_실패하면_502_UPLOAD_FAILED() {
		storage.failWith = new RuntimeException(new IOException("network down"));

		assertThat(codeOf(() -> service.upload(FileKind.IMAGE, file("a.jpg", "image/jpeg", JPG))))
				.isEqualTo(ErrorCode.UPLOAD_FAILED);
	}
}
