package com.akin.portfolio.global.config;

import java.time.Duration;
import java.util.List;
import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

/**
 * CORS (3-9 API 명세) — 허용 출처의 브라우저만 {@code /api/**}를 부를 수 있다.
 * 관리자 화면은 JWT를 Authorization 헤더로 보내므로 쿠키(credentials)는 허용하지 않는다.
 * SecurityConfig의 {@code cors()}가 이 설정을 쓴다 (보안 필터보다 먼저 처리돼야 미리 확인 요청이 401로 막히지 않음).
 */
@Configuration
@EnableConfigurationProperties(CorsProperties.class)
public class CorsConfig {

	@Bean
	public CorsConfigurationSource corsConfigurationSource(CorsProperties properties) {
		CorsConfiguration config = new CorsConfiguration();
		config.setAllowedOrigins(properties.allowedOrigins());
		config.setAllowedMethods(List.of("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"));
		config.setAllowedHeaders(List.of("Authorization", "Content-Type"));
		config.setAllowCredentials(false);
		config.setMaxAge(Duration.ofHours(1)); // 미리 확인(preflight) 결과를 1시간 기억

		UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
		source.registerCorsConfiguration("/api/**", config);
		return source;
	}
}
