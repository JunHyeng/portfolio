package com.akin.portfolio.global.config;

import io.swagger.v3.oas.models.Components;
import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.security.SecurityScheme;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

/**
 * Swagger UI(springdoc) — 개발 중 {@code http://localhost:8080/swagger-ui.html}에서 API를 보고 직접 호출.
 * 관리자 API용 "Bearer JWT" 입력 칸(bearerAuth)을 미리 등록해 둔다 (JWT 로그인은 T11-1).
 * 운영(prod)에서는 application-prod.yml에서 꺼 둔다.
 */
@Configuration
public class OpenApiConfig {

	public static final String BEARER_AUTH = "bearerAuth";

	@Bean
	public OpenAPI portfolioOpenApi() {
		return new OpenAPI()
				.info(new Info()
						.title("Akin Portfolio API")
						.version("v1")
						.description("이준형 포트폴리오 — 공개 콘텐츠 API와 관리자 CRUD API"))
				.components(new Components()
						.addSecuritySchemes(BEARER_AUTH, new SecurityScheme()
								.type(SecurityScheme.Type.HTTP)
								.scheme("bearer")
								.bearerFormat("JWT")));
	}
}
