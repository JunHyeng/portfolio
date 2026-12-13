package com.akin.portfolio.global.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Profile;
import org.springframework.core.annotation.Order;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.web.SecurityFilterChain;

/**
 * dev 전용 — H2 콘솔(/h2-console) 화면을 열어 둔다. 메모리 DB 내용을 브라우저로 확인하는 개발 도구.
 * 이 체인은 /h2-console/** 주소에만 적용되고, 다른 주소는 모두 SecurityConfig가 그대로 처리한다.
 * prod에서는 이 Bean이 아예 안 생기고, 콘솔도 꺼져 있다(spring.h2.console.enabled=false).
 */
@Configuration
@Profile("dev")
public class H2ConsoleSecurityConfig {

	/** application-dev.yml의 spring.h2.console.path(기본값)와 같게 */
	private static final String H2_CONSOLE_PATH = "/h2-console/**";

	@Bean
	@Order(1) // SecurityConfig의 전체 주소 체인보다 먼저 검사해야 이 주소가 여기로 온다
	public SecurityFilterChain h2ConsoleSecurityFilterChain(HttpSecurity http) throws Exception {
		http
				.securityMatcher(H2_CONSOLE_PATH)
				.authorizeHttpRequests(auth -> auth.anyRequest().permitAll())
				// 콘솔 로그인·SQL 실행 폼이 CSRF 토큰 없이 POST 함 → 이 주소에서만 끈다
				.csrf(AbstractHttpConfigurer::disable)
				// 콘솔 화면이 같은 서버의 frame으로 구성됨 → 같은 출처 frame만 허용
				.headers(headers -> headers.frameOptions(frame -> frame.sameOrigin()));
		return http.build();
	}
}
