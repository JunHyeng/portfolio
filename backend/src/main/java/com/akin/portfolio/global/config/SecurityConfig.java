package com.akin.portfolio.global.config;

import com.akin.portfolio.global.security.JsonAuthenticationEntryPoint;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.web.SecurityFilterChain;

/**
 * 보안 기본 틀 (T8-2) — REST API에 맞게 세션·폼 로그인·CSRF를 끄고, CORS를 켜고,
 * 공개 주소만 열어 두고 나머지는 인증이 필요하게 둔다. 인증 실패는 JSON 401.
 * JWT 로그인 필터와 로그인 주소 허용은 T11-1에서 여기에 더한다.
 */
@Configuration
public class SecurityConfig {

	/** 로그인 없이 열어 두는 주소 */
	private static final String[] PUBLIC_PATHS = {
			"/api/public/**", // 사이트 공개 데이터 (Vercel 빌드용)
			"/api/health", // 서버 깨우기용
			"/swagger-ui.html", "/swagger-ui/**", "/v3/api-docs/**", // Swagger (운영에선 꺼짐)
			"/error",
	};

	@Bean
	public SecurityFilterChain securityFilterChain(HttpSecurity http,
			JsonAuthenticationEntryPoint authenticationEntryPoint) throws Exception {
		http
				// JWT를 헤더로 보내는 API라 쿠키 기반 공격(CSRF) 대상이 아님
				.csrf(AbstractHttpConfigurer::disable)
				.cors(Customizer.withDefaults()) // CorsConfig의 corsConfigurationSource 사용
				.sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
				.formLogin(AbstractHttpConfigurer::disable)
				.httpBasic(AbstractHttpConfigurer::disable)
				.exceptionHandling(handling -> handling.authenticationEntryPoint(authenticationEntryPoint))
				.authorizeHttpRequests(auth -> auth
						.requestMatchers(PUBLIC_PATHS).permitAll()
						.anyRequest().authenticated());
		return http.build();
	}
}
