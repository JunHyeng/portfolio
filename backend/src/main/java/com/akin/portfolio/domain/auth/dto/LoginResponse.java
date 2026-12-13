package com.akin.portfolio.domain.auth.dto;

/**
 * 로그인 성공 — {@code { "accessToken": "eyJ...", "expiresIn": 7200 }} (3-9).
 * 관리자 화면은 이후 요청마다 {@code Authorization: Bearer <accessToken>} 헤더를 붙인다.
 *
 * @param expiresIn 유효 시간(초)
 */
public record LoginResponse(String accessToken, long expiresIn) {
}
