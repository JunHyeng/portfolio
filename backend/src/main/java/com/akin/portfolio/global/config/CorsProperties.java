package com.akin.portfolio.global.config;

import java.util.List;
import org.springframework.boot.context.properties.ConfigurationProperties;

/**
 * CORS로 허용할 프론트 주소 — application-*.yml의 {@code app.cors.allowed-origins}.
 * dev: http://localhost:5173 / prod: 환경변수 CORS_ALLOWED_ORIGINS (Vercel 주소, 여러 개면 쉼표로)
 */
@ConfigurationProperties(prefix = "app.cors")
public record CorsProperties(List<String> allowedOrigins) {

	public CorsProperties {
		allowedOrigins = allowedOrigins == null ? List.of() : List.copyOf(allowedOrigins);
	}
}
