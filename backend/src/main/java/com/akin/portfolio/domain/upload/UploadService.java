package com.akin.portfolio.domain.upload;

import com.akin.portfolio.domain.upload.dto.UploadResponse;
import com.akin.portfolio.global.error.BusinessException;
import com.akin.portfolio.global.error.ErrorCode;
import java.io.IOException;
import java.util.UUID;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

/**
 * 업로드 (3-9) — 빈 파일·크기(5MB)·실제 형식(파일 서명)을 검사하고 저장소에 올린다.
 * 저장 이름은 서버가 만든 무작위 값(원래 파일 이름은 쓰지 않음 — 경로 조작·한글 깨짐 방지).
 */
@Service
public class UploadService {

	public static final long MAX_BYTES = 5L * 1024 * 1024;

	private static final Logger log = LoggerFactory.getLogger(UploadService.class);

	private final FileStorage fileStorage;

	public UploadService(FileStorage fileStorage) {
		this.fileStorage = fileStorage;
	}

	public UploadResponse upload(FileKind kind, MultipartFile file) {
		if (file == null || file.isEmpty()) {
			throw new BusinessException(ErrorCode.INVALID_FILE, "올릴 파일을 골라 주세요.");
		}
		if (file.getSize() > MAX_BYTES) {
			throw new BusinessException(ErrorCode.FILE_TOO_LARGE);
		}
		byte[] bytes = read(file);
		FileKind.Format format = kind.detect(bytes)
				.orElseThrow(() -> new BusinessException(ErrorCode.INVALID_FILE, kind.typeMessage()));

		String name = UUID.randomUUID().toString();
		try {
			return new UploadResponse(fileStorage.store(kind, format, name, bytes));
		} catch (IOException | RuntimeException e) {
			log.error("파일 저장 실패 (종류 {}, 형식 {}, {}바이트)", kind, format, bytes.length, e);
			throw new BusinessException(ErrorCode.UPLOAD_FAILED);
		}
	}

	private byte[] read(MultipartFile file) {
		try {
			return file.getBytes();
		} catch (IOException e) {
			throw new BusinessException(ErrorCode.INVALID_FILE, "파일을 읽지 못했습니다. 다시 올려 주세요.");
		}
	}
}
