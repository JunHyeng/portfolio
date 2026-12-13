package com.akin.portfolio.global.security;

import org.springframework.boot.context.properties.ConfigurationProperties;

/**
 * 관리자 계정 1개 — DB에 저장하지 않고 설정값으로만 (3-5 "관리자 계정").
 * dev: application-dev.yml의 개발용 값 / prod: 환경변수 ADMIN_USERNAME, ADMIN_PASSWORD_HASH(BCrypt 해시)
 * 값이 비었으면 서버가 켜지지 않는다 (운영에서 설정을 빠뜨린 채 뜨지 않게).
 */
@ConfigurationProperties(prefix = "app.admin")
public record AdminProperties(String username, String passwordHash) {

	public AdminProperties {
		if (username == null || username.isBlank()) {
			throw new IllegalArgumentException("app.admin.username(ADMIN_USERNAME)이 비어 있습니다.");
		}
		if (passwordHash == null || !passwordHash.matches("^\\$2[aby]\\$\\d{2}\\$.{53}$")) {
			throw new IllegalArgumentException(
					"app.admin.password-hash(ADMIN_PASSWORD_HASH)는 BCrypt 해시여야 합니다. (예: $2a$10$...) 평문 비밀번호를 넣지 마세요.");
		}
	}
}
