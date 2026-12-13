package com.akin.portfolio.domain.certificate;

import static org.hamcrest.Matchers.containsInAnyOrder;
import static org.hamcrest.Matchers.hasSize;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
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

/** T10-2 — 관리자 자격증·학력 API. dev DB(샘플 5개), @WithMockUser(JWT는 T11-1), 테스트마다 되돌린다 */
@SpringBootTest
@AutoConfigureMockMvc
@Transactional
@WithMockUser
class CertificateControllerTest {

	private static final String BASE = "/api/admin/certificates";

	@Autowired
	private MockMvc mockMvc;

	@Autowired
	private JdbcTemplate jdbc;

	private ResultActions send(MockHttpServletRequestBuilder request, String json) throws Exception {
		return mockMvc.perform(request.contentType(MediaType.APPLICATION_JSON).content(json));
	}

	private List<Long> ids() {
		return jdbc.queryForList("SELECT id FROM certificate ORDER BY sort_order", Long.class);
	}

	@Test
	@WithAnonymousUser
	void 로그인하지_않으면_401() throws Exception {
		mockMvc.perform(get(BASE)).andExpect(status().isUnauthorized());
	}

	@Test
	void 목록의_종류는_글자로_나간다() throws Exception {
		mockMvc.perform(get(BASE))
				.andExpect(status().isOk())
				.andExpect(jsonPath("$", hasSize(5)))
				.andExpect(jsonPath("$[0].type").value("EDUCATION"))
				.andExpect(jsonPath("$[0].acquiredAt").value("2022"))
				.andExpect(jsonPath("$[1].type").value("CERTIFICATE"));
	}

	@Test
	void 생성은_201_취득_시기를_빼면_빈_문자열() throws Exception {
		send(post(BASE), """
				{ "name": " SQLD ", "type": "CERTIFICATE" }
				""")
				.andExpect(status().isCreated())
				.andExpect(jsonPath("$.name").value("SQLD"))
				.andExpect(jsonPath("$.type").value("CERTIFICATE"))
				.andExpect(jsonPath("$.acquiredAt").value(""))
				.andExpect(jsonPath("$.sortOrder").value(6));
	}

	@Test
	void 종류가_틀리거나_빠지면_type_칸의_400() throws Exception {
		send(post(BASE), """
				{ "name": "X", "type": "AWARD" }
				""")
				.andExpect(status().isBadRequest())
				.andExpect(jsonPath("$.code").value("INVALID_INPUT"))
				.andExpect(jsonPath("$.errors[0].field").value("type"))
				.andExpect(jsonPath("$.errors[0].message")
						.value("종류는 CERTIFICATE(자격증) 또는 EDUCATION(학력)만 쓸 수 있습니다."));
		send(post(BASE), """
				{ "name": "", "type": "certificate", "acquiredAt": "%s" }
				""".formatted("1".repeat(21)))
				.andExpect(status().isBadRequest())
				.andExpect(jsonPath("$.errors[*].field", containsInAnyOrder("name", "type", "acquiredAt")));
		send(post(BASE), """
				{ "name": "X" }
				""")
				.andExpect(status().isBadRequest())
				.andExpect(jsonPath("$.errors[0].field").value("type"));
	}

	@Test
	void 수정은_200_없는_id는_404() throws Exception {
		String body = "{ \"name\": \"대진대학교 컴퓨터공학과 학사\", \"type\": \"EDUCATION\", \"acquiredAt\": \"2022.02\" }";
		send(put(BASE + "/" + ids().getFirst()), body)
				.andExpect(status().isOk())
				.andExpect(jsonPath("$.acquiredAt").value("2022.02"));
		send(put(BASE + "/999999"), body)
				.andExpect(status().isNotFound())
				.andExpect(jsonPath("$.code").value("CERTIFICATE_NOT_FOUND"));
	}

	@Test
	void 삭제는_204_순서_변경은_200() throws Exception {
		mockMvc.perform(delete(BASE + "/" + ids().getFirst())).andExpect(status().isNoContent());

		List<Long> reversed = new ArrayList<>(ids());
		Collections.reverse(reversed);
		send(put(BASE + "/order"), "{ \"ids\": " + reversed + " }")
				.andExpect(status().isOk())
				.andExpect(jsonPath("$", hasSize(4)))
				.andExpect(jsonPath("$[0].sortOrder").value(1));
	}
}
