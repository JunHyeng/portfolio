package com.akin.portfolio.global.config;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.context.ApplicationContext;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultMatcher;

/**
 * dev 프로필 — H2 콘솔 주소만 보안을 열고(CSRF 끔, frame 같은 출처만), 다른 주소는 그대로인지.
 * MockMvc에는 H2 콘솔 서블릿이 없어서 화면 대신 "보안에 막히지 않았는지(401·403 아님)"를 본다.
 * 실제 화면은 bootRun으로 확인 (작업기록 2026-12-13).
 */
@SpringBootTest
@AutoConfigureMockMvc
class H2ConsoleSecurityTest {

	@Autowired
	private MockMvc mockMvc;

	@Autowired
	private ApplicationContext context;

	private static ResultMatcher 보안에_막히지_않음() {
		return result -> assertThat(result.getResponse().getStatus()).isNotIn(401, 403);
	}

	@Test
	void dev에서는_H2_콘솔이_켜져_있다() {
		assertThat(context.containsBean("h2ConsoleSecurityFilterChain")).isTrue();
		assertThat(context.getEnvironment().getProperty("spring.h2.console.enabled", Boolean.class)).isTrue();
	}

	@Test
	void H2_콘솔은_로그인_없이_열리고_같은_출처_frame만_허용한다() throws Exception {
		mockMvc.perform(get("/h2-console/"))
				.andExpect(보안에_막히지_않음())
				.andExpect(header().string("X-Frame-Options", "SAMEORIGIN"));
	}

	@Test
	void H2_콘솔_폼은_CSRF_토큰_없이_보낼_수_있다() throws Exception {
		mockMvc.perform(post("/h2-console/login.do"))
				.andExpect(보안에_막히지_않음());
	}

	@Test
	void 다른_주소의_보안_설정은_그대로다() throws Exception {
		mockMvc.perform(get("/api/admin/projects"))
				.andExpect(status().isUnauthorized())
				.andExpect(header().string("X-Frame-Options", "DENY"));
		mockMvc.perform(get("/h2-consolex"))
				.andExpect(status().isUnauthorized());
	}
}
