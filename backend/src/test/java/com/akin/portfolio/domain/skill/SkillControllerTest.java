package com.akin.portfolio.domain.skill;

import static org.hamcrest.Matchers.containsInAnyOrder;
import static org.hamcrest.Matchers.hasSize;
import static org.hamcrest.Matchers.matchesPattern;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.test.context.support.WithAnonymousUser;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;
import org.springframework.transaction.annotation.Transactional;

/** T10-3 — 관리자 기술 API. dev DB(샘플 13개), @WithMockUser(JWT는 T11-1), 테스트마다 되돌린다 */
@SpringBootTest
@AutoConfigureMockMvc
@Transactional
@WithMockUser
class SkillControllerTest {

	private static final String BASE = "/api/admin/skills";

	@Autowired
	private MockMvc mockMvc;

	@Autowired
	private JdbcTemplate jdbc;

	private ResultActions send(MockHttpServletRequestBuilder request, String json) throws Exception {
		return mockMvc.perform(request.contentType(MediaType.APPLICATION_JSON).content(json));
	}

	private List<Long> ids() {
		return jdbc.queryForList("SELECT id FROM skill ORDER BY sort_order", Long.class);
	}

	@Test
	@WithAnonymousUser
	void 로그인하지_않으면_401() throws Exception {
		mockMvc.perform(get(BASE)).andExpect(status().isUnauthorized());
	}

	@Test
	void 목록의_수준은_글자로_나간다() throws Exception {
		mockMvc.perform(get(BASE))
				.andExpect(status().isOk())
				.andExpect(jsonPath("$", hasSize(13)))
				.andExpect(jsonPath("$[0].name").value("HTML"))
				.andExpect(jsonPath("$[0].level").value("WORK"))
				.andExpect(jsonPath("$[12].level").value("LEARNING"));
	}

	@Test
	void 생성은_201과_주소_맨_뒤() throws Exception {
		send(post(BASE), "{ \"name\": \" Redis \", \"level\": \"LEARNING\" }")
				.andExpect(status().isCreated())
				.andExpect(header().string("Location", matchesPattern("/api/admin/skills/\\d+")))
				.andExpect(jsonPath("$.name").value("Redis"))
				.andExpect(jsonPath("$.level").value("LEARNING"))
				.andExpect(jsonPath("$.sortOrder").value(14));
	}

	@Test
	void 수준이_틀리거나_빠지면_level_칸의_400() throws Exception {
		send(post(BASE), "{ \"name\": \"Redis\", \"level\": \"EXPERT\" }")
				.andExpect(status().isBadRequest())
				.andExpect(jsonPath("$.code").value("INVALID_INPUT"))
				.andExpect(jsonPath("$.errors[0].field").value("level"))
				.andExpect(jsonPath("$.errors[0].message")
						.value("수준은 WORK(실무) · PROJECT(프로젝트) · LEARNING(학습 중)만 쓸 수 있습니다."));
		send(post(BASE), "{ \"name\": \"%s\" }".formatted("A".repeat(51)))
				.andExpect(status().isBadRequest())
				.andExpect(jsonPath("$.errors[*].field", containsInAnyOrder("name", "level")));
	}

	@Test
	void 수정은_200_없는_id는_404() throws Exception {
		String body = "{ \"name\": \"Docker\", \"level\": \"PROJECT\" }";
		send(put(BASE + "/" + ids().getLast()), body)
				.andExpect(status().isOk())
				.andExpect(jsonPath("$.level").value("PROJECT"))
				.andExpect(jsonPath("$.sortOrder").value(13));
		send(put(BASE + "/999999"), body)
				.andExpect(status().isNotFound())
				.andExpect(jsonPath("$.code").value("SKILL_NOT_FOUND"));
	}

	@Test
	void 삭제는_204_순서_변경은_200_일부만_보내면_400() throws Exception {
		mockMvc.perform(delete(BASE + "/" + ids().getFirst())).andExpect(status().isNoContent());

		List<Long> reversed = new ArrayList<>(ids());
		Collections.reverse(reversed);
		send(put(BASE + "/order"), "{ \"ids\": " + reversed + " }")
				.andExpect(status().isOk())
				.andExpect(jsonPath("$", hasSize(12)))
				.andExpect(jsonPath("$[0].name").value("Docker"));
		send(put(BASE + "/order"), "{ \"ids\": " + reversed.subList(0, 3) + " }")
				.andExpect(status().isBadRequest());
	}
}
