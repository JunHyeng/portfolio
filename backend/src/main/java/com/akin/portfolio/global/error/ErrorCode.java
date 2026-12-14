package com.akin.portfolio.global.error;

import org.springframework.http.HttpStatus;

/**
 * API 오류 코드 — 응답 {@code { code, message, status }}의 값 (3-9 API 명세 "공통 응답").
 * 공통 코드만 여기 두고, 도메인 코드(PROJECT_NOT_FOUND, SLUG_DUPLICATED 등)는 그 기능을 만들 때 추가한다.
 */
public enum ErrorCode {

	INVALID_INPUT(HttpStatus.BAD_REQUEST, "입력값을 확인해 주세요."),
	INVALID_JSON(HttpStatus.BAD_REQUEST, "요청 본문을 읽을 수 없습니다. JSON 형식을 확인해 주세요."),
	UNAUTHORIZED(HttpStatus.UNAUTHORIZED, "로그인이 필요합니다."),
	NOT_FOUND(HttpStatus.NOT_FOUND, "요청한 주소를 찾을 수 없습니다."),
	UNSUPPORTED_MEDIA_TYPE(HttpStatus.UNSUPPORTED_MEDIA_TYPE, "요청 형식(Content-Type)이 맞지 않습니다."),
	METHOD_NOT_ALLOWED(HttpStatus.METHOD_NOT_ALLOWED, "지원하지 않는 요청 방식입니다."),
	INTERNAL_ERROR(HttpStatus.INTERNAL_SERVER_ERROR, "서버 오류가 발생했습니다. 잠시 후 다시 시도해 주세요."),

	// 프로젝트 (T9-2)
	PROJECT_NOT_FOUND(HttpStatus.NOT_FOUND, "프로젝트를 찾을 수 없습니다."),
	SLUG_DUPLICATED(HttpStatus.CONFLICT, "이미 쓰고 있는 slug입니다."),

	// 프로필 (T10-1) — 행은 V1이 넣으므로, 없으면 DB 초기화 문제
	PROFILE_NOT_FOUND(HttpStatus.NOT_FOUND, "프로필 정보가 없습니다. DB 초기 데이터를 확인해 주세요."),

	// 경력·자격증 (T10-2)
	CAREER_NOT_FOUND(HttpStatus.NOT_FOUND, "경력을 찾을 수 없습니다."),
	CERTIFICATE_NOT_FOUND(HttpStatus.NOT_FOUND, "자격증·학력을 찾을 수 없습니다."),

	// 기술·링크 (T10-3)
	SKILL_NOT_FOUND(HttpStatus.NOT_FOUND, "기술을 찾을 수 없습니다."),
	LINK_NOT_FOUND(HttpStatus.NOT_FOUND, "링크를 찾을 수 없습니다."),

	// 로그인 (T11-1)
	LOGIN_FAILED(HttpStatus.UNAUTHORIZED, "아이디 또는 비밀번호가 올바르지 않습니다."),
	LOGIN_LOCKED(HttpStatus.TOO_MANY_REQUESTS, "로그인 시도가 너무 많습니다. 잠시 뒤에 다시 시도해 주세요."),

	// 업로드 (T11-2)
	INVALID_FILE(HttpStatus.BAD_REQUEST, "파일을 확인해 주세요."),
	FILE_TOO_LARGE(HttpStatus.CONTENT_TOO_LARGE, "파일은 5MB 이하만 올릴 수 있습니다."),
	UPLOAD_FAILED(HttpStatus.BAD_GATEWAY, "파일 저장소에 올리지 못했습니다. 잠시 뒤에 다시 시도해 주세요."),

	// 사이트 반영 (T11-3)
	PUBLISH_TOO_SOON(HttpStatus.TOO_MANY_REQUESTS, "방금 반영을 요청했습니다. 1분 뒤에 다시 눌러 주세요."),
	PUBLISH_FAILED(HttpStatus.BAD_GATEWAY, "Vercel에 반영을 요청하지 못했습니다. 잠시 뒤에 다시 눌러 주세요."),

	// 방문 기록 (TA-2)
	INVALID_TRACK(HttpStatus.BAD_REQUEST, "방문 기록 형식이 맞지 않습니다."),
	TRACK_TOO_LARGE(HttpStatus.CONTENT_TOO_LARGE, "방문 기록 본문은 2KB 이하여야 합니다."),
	TRACK_TOO_MANY(HttpStatus.TOO_MANY_REQUESTS, "방문 기록 요청이 너무 많습니다."),

	// 방문 통계 (TA-3)
	INVALID_RANGE(HttpStatus.BAD_REQUEST, "통계 기간을 확인해 주세요.");

	private final HttpStatus status;
	private final String message;

	ErrorCode(HttpStatus status, String message) {
		this.status = status;
		this.message = message;
	}

	public HttpStatus getStatus() {
		return status;
	}

	public String getMessage() {
		return message;
	}
}
