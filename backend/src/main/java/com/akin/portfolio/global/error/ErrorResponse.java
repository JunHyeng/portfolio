package com.akin.portfolio.global.error;

import com.fasterxml.jackson.annotation.JsonInclude;
import java.util.List;

/**
 * 실패 응답 본문 (3-9 API 명세):
 * {@code { "code": "PROJECT_NOT_FOUND", "message": "...", "status": 404 }}
 * 입력값 오류(400)일 때만 {@code errors}에 필드별 메시지가 붙는다 (비어 있으면 응답에서 빠짐).
 */
public record ErrorResponse(
		String code,
		String message,
		int status,
		@JsonInclude(JsonInclude.Include.NON_EMPTY) List<FieldError> errors) {

	/** 필드 하나의 오류 — 예: {@code { "field": "title", "message": "비어 있을 수 없습니다" }} */
	public record FieldError(String field, String message) {
	}

	public static ErrorResponse of(ErrorCode errorCode) {
		return of(errorCode, errorCode.getMessage());
	}

	public static ErrorResponse of(ErrorCode errorCode, String message) {
		return new ErrorResponse(errorCode.name(), message, errorCode.getStatus().value(), List.of());
	}

	public static ErrorResponse of(ErrorCode errorCode, List<FieldError> errors) {
		return new ErrorResponse(
				errorCode.name(), errorCode.getMessage(), errorCode.getStatus().value(), List.copyOf(errors));
	}
}
