package com.akin.portfolio.domain.upload;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyMap;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.cloudinary.Cloudinary;
import com.cloudinary.Transformation;
import com.cloudinary.Uploader;
import java.io.IOException;
import java.util.Map;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;

/**
 * Cloudinary에 보내는 옵션 확인 — 진짜 Cloudinary 대신 가짜(Mockito)를 넣는다 (계정·네트워크 없이).
 * 실제 업로드는 배포(T15) 때 운영 계정으로 확인.
 */
class CloudinaryFileStorageTest {

	private final Cloudinary cloudinary = mock(Cloudinary.class);
	private final Uploader uploader = mock(Uploader.class);
	private final CloudinaryFileStorage storage = new CloudinaryFileStorage(cloudinary);

	@BeforeEach
	void setUp() throws IOException {
		when(cloudinary.uploader()).thenReturn(uploader);
		when(uploader.upload(any(), anyMap())).thenReturn(Map.of(
				"secure_url", "https://res.cloudinary.com/demo/image/upload/v1/portfolio/images/abc.webp"));
	}

	@SuppressWarnings("unchecked")
	private Map<String, Object> sentOptions(byte[] bytes) throws IOException {
		ArgumentCaptor<Map<String, Object>> captor = ArgumentCaptor.forClass(Map.class);
		verify(uploader).upload(eq(bytes), captor.capture());
		return captor.getValue();
	}

	@Test
	void 이미지는_가로_1600px_이하_webp로_바꿔_저장하게_보낸다() throws IOException {
		byte[] bytes = UploadServiceTest.PNG;

		String url = storage.store(FileKind.IMAGE, FileKind.Format.PNG, "abc", bytes);

		assertThat(url).startsWith("https://res.cloudinary.com/");
		Map<String, Object> options = sentOptions(bytes);
		assertThat(options).containsEntry("resource_type", "image")
				.containsEntry("folder", "portfolio/images")
				.containsEntry("public_id", "abc")
				.containsEntry("format", "webp")
				.containsEntry("overwrite", false);
		assertThat(((Transformation<?>) options.get("transformation")).generate()).isEqualTo("c_limit,w_1600");
	}

	@Test
	void 이력서는_raw로_확장자를_붙여_저장하게_보낸다() throws IOException {
		byte[] bytes = UploadServiceTest.PDF;

		storage.store(FileKind.RESUME, FileKind.Format.PDF, "cv", bytes);

		assertThat(sentOptions(bytes)).containsEntry("resource_type", "raw")
				.containsEntry("folder", "portfolio/resumes")
				.containsEntry("public_id", "cv.pdf")
				.doesNotContainKeys("format", "transformation");
	}

	@Test
	void 응답에_주소가_없으면_실패로_본다() throws IOException {
		when(uploader.upload(any(), anyMap())).thenReturn(Map.of("error", "x"));

		assertThatThrownBy(() -> storage.store(FileKind.IMAGE, FileKind.Format.JPG, "a", UploadServiceTest.JPG))
				.isInstanceOf(IOException.class);
	}

	@Test
	void 접속_정보가_없거나_형식이_틀리면_서버가_켜지지_않는다_비밀값은_메시지에_안_남김() {
		assertThatThrownBy(() -> new CloudinaryFileStorage(""))
				.isInstanceOf(IllegalArgumentException.class).hasMessageContaining("CLOUDINARY_URL");
		assertThatThrownBy(() -> new CloudinaryFileStorage("https://key:my-secret@cloud"))
				.isInstanceOf(IllegalArgumentException.class).message().doesNotContain("my-secret");
	}

	@Test
	void 맞는_형식이면_만들어진다() {
		CloudinaryFileStorage real = new CloudinaryFileStorage("cloudinary://123:secret@demo");
		assertThat(real).isNotNull();
	}
}
