package com.akin.portfolio.domain.upload;

import java.util.List;
import java.util.Optional;

/**
 * 올릴 수 있는 파일 종류 (3-9 업로드). 확장자·Content-Type은 바꿔 보낼 수 있어서 믿지 않고,
 * 파일 앞부분의 바이트(파일 서명)로 진짜 형식을 판별한다.
 */
public enum FileKind {

	/** 사진·프로젝트 이미지 — jpg/png/webp (svg·gif는 받지 않음: svg는 스크립트를 담을 수 있음) */
	IMAGE("jpg·png·webp 이미지만 올릴 수 있습니다.", List.of(Format.JPG, Format.PNG, Format.WEBP)),

	/** 이력서 — PDF만 */
	RESUME("PDF 파일만 올릴 수 있습니다.", List.of(Format.PDF));

	private final String typeMessage;
	private final List<Format> formats;

	FileKind(String typeMessage, List<Format> formats) {
		this.typeMessage = typeMessage;
		this.formats = formats;
	}

	public String typeMessage() {
		return typeMessage;
	}

	/** 이 종류로 받을 수 있는 형식이면 그 형식 */
	public Optional<Format> detect(byte[] bytes) {
		return formats.stream().filter(format -> format.matches(bytes)).findFirst();
	}

	/** 실제 파일 형식 — 저장할 때 붙일 확장자와 판별용 서명 */
	public enum Format {
		JPG("jpg"),
		PNG("png"),
		WEBP("webp"),
		PDF("pdf");

		private final String extension;

		Format(String extension) {
			this.extension = extension;
		}

		public String extension() {
			return extension;
		}

		boolean matches(byte[] b) {
			return switch (this) {
				case JPG -> startsWith(b, 0, 0xFF, 0xD8, 0xFF);
				case PNG -> startsWith(b, 0, 0x89, 'P', 'N', 'G', 0x0D, 0x0A, 0x1A, 0x0A);
				case WEBP -> startsWith(b, 0, 'R', 'I', 'F', 'F') && startsWith(b, 8, 'W', 'E', 'B', 'P');
				case PDF -> startsWith(b, 0, '%', 'P', 'D', 'F', '-');
			};
		}

		private static boolean startsWith(byte[] bytes, int offset, int... expected) {
			if (bytes.length < offset + expected.length) {
				return false;
			}
			for (int i = 0; i < expected.length; i++) {
				if ((bytes[offset + i] & 0xFF) != expected[i]) {
					return false;
				}
			}
			return true;
		}
	}
}
