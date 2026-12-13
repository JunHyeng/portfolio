package com.akin.portfolio.global.security;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import java.time.Duration;
import org.junit.jupiter.api.Test;

/** 관리자 계정·JWT 설정값 검사 — 운영에서 값을 빠뜨리거나 잘못 넣으면 서버가 켜지지 않아야 한다 */
class AuthPropertiesTest {

	private static final String HASH = "$2a$10$5OU8EcamuZVpz1L6j1LFw.1KycNmjU.C.uM1rB5iv5Q4Jl6b0XylG";

	@Test
	void 관리자_아이디가_비면_거부() {
		assertThatThrownBy(() -> new AdminProperties(" ", HASH))
				.isInstanceOf(IllegalArgumentException.class).hasMessageContaining("ADMIN_USERNAME");
	}

	@Test
	void 비밀번호_칸에_평문을_넣으면_거부() {
		assertThatThrownBy(() -> new AdminProperties("admin", "admin1234"))
				.isInstanceOf(IllegalArgumentException.class).hasMessageContaining("BCrypt");
		assertThatThrownBy(() -> new AdminProperties("admin", null))
				.isInstanceOf(IllegalArgumentException.class);
	}

	@Test
	void BCrypt_해시면_통과() {
		assertThat(new AdminProperties("admin", HASH).username()).isEqualTo("admin");
	}

	@Test
	void JWT_키가_32바이트보다_짧으면_거부() {
		assertThatThrownBy(() -> new JwtProperties("short-secret", Duration.ofHours(2)))
				.isInstanceOf(IllegalArgumentException.class).hasMessageContaining("JWT_SECRET");
		assertThatThrownBy(() -> new JwtProperties(null, null)).isInstanceOf(IllegalArgumentException.class);
	}

	@Test
	void 유효_시간을_안_주면_2시간() {
		assertThat(new JwtProperties("x".repeat(32), null).expiresIn()).isEqualTo(Duration.ofHours(2));
	}
}
