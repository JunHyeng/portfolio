package com.akin.portfolio.domain.career;

import static org.hamcrest.Matchers.containsInAnyOrder;
import static org.hamcrest.Matchers.containsString;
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

/** T10-2 — 관리자 경력 API. dev DB(샘플 5개), @WithMockUser(JWT는 T11-1), 테스트마다 되돌린다 */
@SpringBootTest
@AutoConfigureMockMvc
@Transactional
@WithMockUser
class CareerControllerTest {

	private static final String BASE = "/api/admin/careers";
	private static final String VALID = """
			{ "company": " 새 회사 ", "role": "백엔드 개발자", "period": "2027.01 – 현재", "description": "API 개발" }
			""";

	@Autowired
	private MockMvc mockMvc;

	@Autowired
	private JdbcTemplate jdbc;

	private ResultActions send(MockHttpServletRequestBuilder request, String json) throws Exception {
		return mockMvc.perform(request.contentType(MediaType.APPLICATION_JSON).content(json));
	}

	private List<Long> ids() {
		return jdbc.queryForList("SELECT id FROM career ORDER BY sort_order", Long.class);
	}

	@Test
	@WithAnonymousUser
	void 로그인하지_않으면_401() throws Exception {
		mockMvc.perform(get(BASE)).andExpect(status().isUnauthorized());
	}

	@Test
	void 목록() throws Exception {
		mockMvc.perform(get(BASE))
				.andExpect(status().isOk())
				.andExpect(jsonPath("$", hasSize(5)))
				.andExpect(jsonPath("$[0].company").value("케이와이파트너스"))
				.andExpect(jsonPath("$[0].sortOrder").value(1))
				.andExpect(jsonPath("$[0].id").isNumber());
	}

	@Test
	void 생성은_201과_주소_설명을_빼면_빈_문자열() throws Exception {
		send(post(BASE), VALID)
				.andExpect(status().isCreated())
				.andExpect(header().string("Location", matchesPattern("/api/admin/careers/\\d+")))
				.andExpect(jsonPath("$.company").value("새 회사"))
				.andExpect(jsonPath("$.sortOrder").value(6));

		send(post(BASE), """
				{ "company": "A", "role": "B", "period": "2020" }
				""")
				.andExpect(status().isCreated())
				.andExpect(jsonPath("$.description").value(""));
	}

	@Test
	void 필수_칸이_비면_400과_필드별_메시지() throws Exception {
		send(post(BASE), """
				{ "company": "", "role": " ", "description": "%s" }
				""".formatted("가".repeat(1_001)))
				.andExpect(status().isBadRequest())
				.andExpect(jsonPath("$.code").value("INVALID_INPUT"))
				.andExpect(jsonPath("$.errors[*].field", containsInAnyOrder("company", "role", "period", "description")));
	}

	@Test
	void 수정은_200_없는_id는_404() throws Exception {
		send(put(BASE + "/" + ids().getFirst()), VALID)
				.andExpect(status().isOk())
				.andExpect(jsonPath("$.role").value("백엔드 개발자"))
				.andExpect(jsonPath("$.sortOrder").value(1));
		send(put(BASE + "/999999"), VALID)
				.andExpect(status().isNotFound())
				.andExpect(jsonPath("$.code").value("CAREER_NOT_FOUND"));
	}

	@Test
	void 삭제는_204_다시_지우면_404() throws Exception {
		Long id = ids().getFirst();

		mockMvc.perform(delete(BASE + "/" + id)).andExpect(status().isNoContent());
		mockMvc.perform(delete(BASE + "/" + id)).andExpect(status().isNotFound());
		mockMvc.perform(get(BASE)).andExpect(jsonPath("$[0].sortOrder").value(1));
	}

	@Test
	void 순서_변경_성공과_실패() throws Exception {
		List<Long> ids = ids();
		List<Long> moved = new ArrayList<>(ids.subList(1, ids.size()));
		moved.add(ids.getFirst());

		send(put(BASE + "/order"), "{ \"ids\": " + moved + " }")
				.andExpect(status().isOk())
				.andExpect(jsonPath("$[4].company").value("케이와이파트너스"))
				.andExpect(jsonPath("$[4].sortOrder").value(5));
		send(put(BASE + "/order"), "{ \"ids\": " + ids.subList(0, 2) + " }")
				.andExpect(status().isBadRequest())
				.andExpect(jsonPath("$.message").value(containsString("모든 항목")));
		send(put(BASE + "/order"), "{ \"ids\": [] }")
				.andExpect(status().isBadRequest())
				.andExpect(jsonPath("$.errors[0].field").value("ids"));
	}

	@Test
	void 상세_조회_주소는_없다_405() throws Exception {
		mockMvc.perform(get(BASE + "/" + ids().getFirst())).andExpect(status().isMethodNotAllowed());
	}
}
