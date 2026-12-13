package com.akin.portfolio.domain.upload;

import java.io.IOException;

/**
 * 검사를 마친 파일을 실제로 저장하고 공개 주소를 돌려준다.
 * 운영: {@link CloudinaryFileStorage} / dev 기본: {@link LocalFileStorage} — app.upload.storage로 고름
 */
public interface FileStorage {

	/**
	 * @param kind   이미지인지 이력서인지
	 * @param format 파일 서명으로 판별한 실제 형식
	 * @param name   저장할 이름 (확장자 없음, 서버가 만든 무작위 값)
	 * @return 브라우저에서 열 수 있는 주소
	 */
	String store(FileKind kind, FileKind.Format format, String name, byte[] bytes) throws IOException;
}
