package com.akin.portfolio.global.common;

/**
 * 여러 도메인의 요청 DTO가 같이 쓰는 입력 규칙 (검증 어노테이션에 넣는 상수 + 값 정리 함수).
 * 주소는 http(s)만 받는다 — javascript: 같은 주소를 막으려고 (3-10).
 */
public final class InputRules {

	/** http(s) 주소 (필수 칸용) */
	public static final String URL_PATTERN = "^https?://\\S+$";
	/** http(s) 주소, 비어 있어도 됨 (선택 칸용) */
	public static final String OPTIONAL_URL_PATTERN = "^(https?://\\S+)?$";
	public static final String URL_MESSAGE = "http:// 또는 https:// 로 시작하는 주소를 입력해 주세요.";
	public static final String URL_SIZE_MESSAGE = "주소는 500자 이하로 입력해 주세요.";
	/** DB의 URL 컬럼 길이 (V1) */
	public static final int URL_MAX = 500;

	private InputRules() {
	}

	/** 선택 글자 칸 — null이면 ""(DB NOT NULL), 앞뒤 공백 정리 */
	public static String text(String value) {
		return value == null ? "" : value.strip();
	}

	/** 선택 주소 칸 — 비었으면 null, 앞뒤 공백 정리 */
	public static String url(String value) {
		return value == null || value.isBlank() ? null : value.strip();
	}
}
