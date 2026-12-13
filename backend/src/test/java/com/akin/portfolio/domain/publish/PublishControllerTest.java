package com.akin.portfolio.domain.publish;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.security.test.context.support.WithAnonymousUser;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;

/** T11-3 — 사이트 반영 API. dev 설정 그대로(훅은 로그만), 테스트마다 기록을 되돌린다 */
@SpringBootTest
@AutoConfigureMockMvc
@Transactional
@WithMockUser
class PublishControllerTest {

	private static final String PUBLISH = "/api/admin/publish";
	private static final String LATEST = "/api/admin/publish/latest";

	@Autowired
	private MockMvc mockMvc;

	@Test
	void 기록이_없으면_latest는_204() throws Exception {
		mockMvc.perform(get(LATEST)).andExpect(status().isNoContent()).andExpect(content().string(""));
	}

	@Test
	void 반영하면_200_REQUESTED와_요청_시각_latest에도_같은_값() throws Exception {
		String body = mockMvc.perform(post(PUBLISH))
				.andExpect(status().isOk())
				.andExpect(jsonPath("$.status").value("REQUESTED"))
				.andExpect(jsonPath("$.requestedAt").isString())
				.andReturn().getResponse().getContentAsString();

		mockMvc.perform(get(LATEST)).andExpect(status().isOk()).andExpect(content().json(body));
	}

	@Test
	void 바로_다시_누르면_429_PUBLISH_TOO_SOON() throws Exception {
		mockMvc.perform(post(PUBLISH)).andExpect(status().isOk());

		mockMvc.perform(post(PUBLISH))
				.andExpect(status().isTooManyRequests())
				.andExpect(jsonPath("$.code").value("PUBLISH_TOO_SOON"))
				.andExpect(jsonPath("$.message").value(org.hamcrest.Matchers.matchesPattern(
						"방금 반영을 요청했습니다\\. \\d+초 뒤에 다시 눌러 주세요\\.")));
	}

	@Test
	@WithAnonymousUser
	void 로그인_안_하면_401() throws Exception {
		mockMvc.perform(post(PUBLISH)).andExpect(status().isUnauthorized());
		mockMvc.perform(get(LATEST)).andExpect(status().isUnauthorized());
	}
}
