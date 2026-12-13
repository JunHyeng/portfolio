package com.akin.portfolio.global.security;

import java.nio.charset.StandardCharsets;
import java.time.Duration;
import org.springframework.boot.context.properties.ConfigurationProperties;

/**
 * JWT 설정 — 서명 키(HS256)와 토큰 유효 시간.
 * dev: application-dev.yml의 개발용 키 / prod: 환경변수 JWT_SECRET (긴 랜덤 문자열)
 *
 * @param secret    32바이트(영문 32자) 이상 — HS256 키 길이 최소 기준. 짧으면 서버가 켜지지 않는다
 * @param expiresIn 토큰 유효 시간 (3-9: 2시간, 리프레시 토큰 없음)
 */
@ConfigurationProperties(prefix = "app.jwt")
public record JwtProperties(String secret, Duration expiresIn) {

	static final int MIN_SECRET_BYTES = 32;

	public JwtProperties {
		if (secret == null || secret.getBytes(StandardCharsets.UTF_8).length < MIN_SECRET_BYTES) {
			throw new IllegalArgumentException(
					"app.jwt.secret(JWT_SECRET)은 " + MIN_SECRET_BYTES + "바이트 이상이어야 합니다. (긴 랜덤 문자열을 넣으세요)");
		}
		if (expiresIn == null) {
			expiresIn = Duration.ofHours(2);
		}
	}
}
