package com.akin.portfolio.global.config;

import com.akin.portfolio.domain.upload.CloudinaryFileStorage;
import com.akin.portfolio.domain.upload.FileStorage;
import com.akin.portfolio.domain.upload.LocalFileStorage;
import com.akin.portfolio.domain.upload.UploadProperties;
import java.nio.file.Path;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.core.annotation.Order;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

/**
 * 업로드 저장소 고르기 (T11-2) — {@code app.upload.storage}
 * - cloudinary: 운영(prod는 이것만). CLOUDINARY_URL이 비었으면 서버가 켜지지 않는다
 * - local: dev 기본. 내 PC 폴더에 저장하고 /uploads/** 로 보여 준다 (이 설정일 때만 그 주소가 생김)
 */
@Configuration
@EnableConfigurationProperties(UploadProperties.class)
public class UploadConfig {

	@Bean
	public FileStorage fileStorage(UploadProperties properties) {
		String storage = properties.storage() == null ? "" : properties.storage();
		return switch (storage) {
			case "cloudinary" -> new CloudinaryFileStorage(properties.cloudinaryUrl());
			case "local" -> new LocalFileStorage(Path.of(properties.localDir()));
			default -> throw new IllegalArgumentException(
					"app.upload.storage는 cloudinary 또는 local이어야 합니다. (지금: '" + storage + "')");
		};
	}

	/** local 저장소일 때만 — 저장한 파일을 로그인 없이 볼 수 있게 (사이트 화면이 이미지를 불러오므로) */
	@Configuration
	@ConditionalOnProperty(prefix = "app.upload", name = "storage", havingValue = "local")
	static class LocalUploadConfig implements WebMvcConfigurer {

		private final UploadProperties properties;

		LocalUploadConfig(UploadProperties properties) {
			this.properties = properties;
		}

		@Override
		public void addResourceHandlers(ResourceHandlerRegistry registry) {
			String location = Path.of(properties.localDir()).toAbsolutePath().normalize().toUri().toString();
			registry.addResourceHandler(LocalFileStorage.URL_PREFIX + "**")
					.addResourceLocations(location.endsWith("/") ? location : location + "/");
		}

		@Bean
		@Order(2) // SecurityConfig의 전체 주소 체인보다 먼저 (H2 콘솔은 1)
		SecurityFilterChain localUploadsSecurityFilterChain(HttpSecurity http) throws Exception {
			http
					.securityMatcher(LocalFileStorage.URL_PREFIX + "**")
					.authorizeHttpRequests(auth -> auth
							.requestMatchers(HttpMethod.GET, LocalFileStorage.URL_PREFIX + "**").permitAll()
							.anyRequest().denyAll());
			return http.build();
		}
	}
}
