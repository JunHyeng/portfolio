package com.akin.portfolio.global.error;

/**
 * 서비스에서 "규칙상 안 되는 요청"을 알릴 때 던지는 예외.
 * 예: {@code throw new BusinessException(ErrorCode.PROJECT_NOT_FOUND);}
 * GlobalExceptionHandler가 ErrorCode의 상태·메시지로 JSON 응답을 만든다.
 */
public class BusinessException extends RuntimeException {

	private final ErrorCode errorCode;

	public BusinessException(ErrorCode errorCode) {
		super(errorCode.getMessage());
		this.errorCode = errorCode;
	}

	/** 기본 메시지 대신 더 구체적인 메시지를 줄 때 (예: "slug 'abc'가 이미 있습니다.") */
	public BusinessException(ErrorCode errorCode, String message) {
		super(message);
		this.errorCode = errorCode;
	}

	public ErrorCode getErrorCode() {
		return errorCode;
	}
}
