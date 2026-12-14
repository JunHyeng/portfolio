package com.akin.portfolio.global.config;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.options;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.context.ApplicationContext;
import org.springframework.http.HttpHeaders;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;

/**
 * prod 프로필 설정 확인 — 환경변수 자리에 테스트 값을 넣고(DB는 H2로 대신) 켠다.
 * CORS_ALLOWED_ORIGINS의 쉼표 목록이 그대로 허용되고, Swagger는 꺼져 있어야 한다.
 * DB에는 테이블과 기본 프로필만 들어가고, dev 샘플 데이터는 들어가지 않아야 한다 (T8-3).
 */
@SpringBootTest(properties = {
		"DB_URL=jdbc:h2:mem:prodcheck;MODE=PostgreSQL;DATABASE_TO_LOWER=TRUE",
		"DB_USERNAME=sa",
		"DB_PASSWORD=",
		"ADMIN_USERNAME=prod-admin",
		"ADMIN_PASSWORD_HASH=$2a$10$5OU8EcamuZVpz1L6j1LFw.1KycNmjU.C.uM1rB5iv5Q4Jl6b0XylG",
		"JWT_SECRET=test-only-prod-profile-secret-0123456789",
		"CLOUDINARY_URL=cloudinary://123456:test-secret@test-cloud",
		"VERCEL_DEPLOY_HOOK_URL=https://api.vercel.com/v1/integrations/deploy/test/hook",
		"CORS_ALLOWED_ORIGINS=https://a.example.com,https://b.example.com",
})
@ActiveProfiles("prod")
@AutoConfigureMockMvc
class ProdProfileTest {

	@Autowired
	private MockMvc mockMvc;

	@Autowired
	private CorsProperties corsProperties;

	@Autowired
	private JdbcTemplate jdbc;

	@Autowired
	private ApplicationContext context;

	@Test
	void 쉼표로_적은_운영_주소가_모두_허용된다() throws Exception {
		assertThat(corsProperties.allowedOrigins()).containsExactly("https://a.example.com", "https://b.example.com");

		mockMvc.perform(options("/api/admin/projects")
						.header(HttpHeaders.ORIGIN, "https://b.example.com")
						.header(HttpHeaders.ACCESS_CONTROL_REQUEST_METHOD, "GET"))
				.andExpect(status().isOk())
				.andExpect(header().string(HttpHeaders.ACCESS_CONTROL_ALLOW_ORIGIN, "https://b.example.com"));
	}

	@Test
	void 개발_주소는_운영에서_허용되지_않는다() throws Exception {
		mockMvc.perform(options("/api/admin/projects")
						.header(HttpHeaders.ORIGIN, "http://localhost:5173")
						.header(HttpHeaders.ACCESS_CONTROL_REQUEST_METHOD, "GET"))
				.andExpect(status().isForbidden());
	}

	@Test
	void 운영에서는_Swagger가_꺼져_있다() throws Exception {
		mockMvc.perform(get("/v3/api-docs")).andExpect(status().isNotFound());
	}

	@Test
	void 운영에는_테이블과_기본_프로필만_들어가고_샘플_데이터는_없다() {
		assertThat(jdbc.queryForList("SELECT script FROM \"flyway_schema_history\" WHERE type = 'SQL' AND success = TRUE", String.class))
				.containsExactly("V1__init.sql", "V2__page_view.sql");
		assertThat(jdbc.queryForObject("SELECT COUNT(*) FROM profile", Integer.class)).isEqualTo(1);
		assertThat(jdbc.queryForObject("SELECT COUNT(*) FROM project", Integer.class)).isZero();
		assertThat(jdbc.queryForObject("SELECT COUNT(*) FROM career", Integer.class)).isZero();
	}

	@Test
	void 운영에서는_H2_콘솔이_꺼져_있고_주소도_막혀_있다() throws Exception {
		assertThat(context.getEnvironment().getProperty("spring.h2.console.enabled", Boolean.class)).isFalse();
		assertThat(context.containsBean("h2ConsoleSecurityFilterChain")).isFalse();
		mockMvc.perform(get("/h2-console/")).andExpect(status().isUnauthorized());
	}

	@Test
	void 운영에서는_Cloudinary에_저장하고_로컬_업로드_주소는_없다() throws Exception {
		assertThat(context.getBean(com.akin.portfolio.domain.upload.FileStorage.class))
				.isInstanceOf(com.akin.portfolio.domain.upload.CloudinaryFileStorage.class);
		assertThat(context.containsBean("localUploadsSecurityFilterChain")).isFalse();
		mockMvc.perform(get("/uploads/images/a.webp")).andExpect(status().isUnauthorized());
	}

	@Test
	void 운영에서는_Vercel_Deploy_Hook을_부른다() {
		assertThat(context.getBean(com.akin.portfolio.domain.publish.DeployHook.class))
				.isInstanceOf(com.akin.portfolio.domain.publish.VercelDeployHook.class);
	}
}
