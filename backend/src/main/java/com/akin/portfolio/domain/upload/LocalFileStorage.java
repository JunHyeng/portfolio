package com.akin.portfolio.domain.upload;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import org.springframework.web.servlet.support.ServletUriComponentsBuilder;

/**
 * dev 전용 — 내 PC 폴더에 저장하고 이 서버의 {@code /uploads/**} 주소로 보여 준다.
 * Cloudinary 계정 없이도 관리자 화면 업로드를 시험하기 위한 것. 크기·webp 변환은 하지 않고 원본 그대로 둔다.
 */
public class LocalFileStorage implements FileStorage {

	/** 파일을 보여 줄 주소 앞부분 (UploadConfig의 정적 파일 연결·보안 설정과 같게) */
	public static final String URL_PREFIX = "/uploads/";

	private final Path root;

	public LocalFileStorage(Path root) {
		this.root = root.toAbsolutePath().normalize();
	}

	public Path root() {
		return root;
	}

	@Override
	public String store(FileKind kind, FileKind.Format format, String name, byte[] bytes) throws IOException {
		String folder = kind == FileKind.IMAGE ? "images" : "resumes";
		String fileName = name + "." + format.extension();
		Path dir = Files.createDirectories(root.resolve(folder));
		Files.write(dir.resolve(fileName), bytes);
		return ServletUriComponentsBuilder.fromCurrentContextPath()
				.path(URL_PREFIX + folder + "/" + fileName)
				.toUriString();
	}
}
