package com.akin.portfolio.domain.link;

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

/** T10-3 — 관리자 링크 API. dev DB(샘플 GitHub 1개), @WithMockUser(JWT는 T11-1), 테스트마다 되돌린다 */
@SpringBootTest
@AutoConfigureMockMvc
@Transactional
@WithMockUser
class LinkControllerTest {

	private static final String BASE = "/api/admin/links";
	private static final String BLOG = "{ \"label\": \" Blog \", \"url\": \"https://blog.example.com\" }";

	@Autowired
	private MockMvc mockMvc;

	@Autowired
	private JdbcTemplate jdbc;

	private ResultActions send(MockHttpServletRequestBuilder request, String json) throws Exception {
		return mockMvc.perform(request.contentType(MediaType.APPLICATION_JSON).content(json));
	}

	private List<Long> ids() {
		return jdbc.queryForList("SELECT id FROM link ORDER BY sort_order", Long.class);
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
				.andExpect(jsonPath("$", hasSize(1)))
				.andExpect(jsonPath("$[0].label").value("GitHub"))
				.andExpect(jsonPath("$[0].url").value("https://github.com/JunHyeng"));
	}

	@Test
	void 생성은_201_라벨_앞뒤_공백_정리() throws Exception {
		send(post(BASE), BLOG)
				.andExpect(status().isCreated())
				.andExpect(header().string("Location", matchesPattern("/api/admin/links/\\d+")))
				.andExpect(jsonPath("$.label").value("Blog"))
				.andExpect(jsonPath("$.url").value("https://blog.example.com"))
				.andExpect(jsonPath("$.sortOrder").value(2));
	}

	@Test
	void 주소가_http_s가_아니거나_비면_400() throws Exception {
		for (String bad : List.of("javascript:alert(1)", "github.com/JunHyeng", "mailto:a@b.co", "https://a b")) {
			send(post(BASE), "{ \"label\": \"X\", \"url\": \"" + bad + "\" }")
					.andExpect(status().isBadRequest())
					.andExpect(jsonPath("$.errors[0].field").value("url"));
		}
		send(post(BASE), "{ \"label\": \"\" }")
				.andExpect(status().isBadRequest())
				.andExpect(jsonPath("$.errors[*].field", containsInAnyOrder("label", "url")));
	}

	@Test
	void 수정은_200_없는_id는_404() throws Exception {
		send(put(BASE + "/" + ids().getFirst()), "{ \"label\": \"GitHub\", \"url\": \"https://github.com/new\" }")
				.andExpect(status().isOk())
				.andExpect(jsonPath("$.url").value("https://github.com/new"));
		send(put(BASE + "/999999"), BLOG)
				.andExpect(status().isNotFound())
				.andExpect(jsonPath("$.code").value("LINK_NOT_FOUND"));
	}

	@Test
	void 순서_변경과_삭제() throws Exception {
		send(post(BASE), BLOG).andExpect(status().isCreated());
		List<Long> ids = ids();

		send(put(BASE + "/order"), "{ \"ids\": [" + ids.get(1) + ", " + ids.get(0) + "] }")
				.andExpect(status().isOk())
				.andExpect(jsonPath("$[0].label").value("Blog"))
				.andExpect(jsonPath("$[1].sortOrder").value(2));

		mockMvc.perform(delete(BASE + "/" + ids.get(1))).andExpect(status().isNoContent());
		mockMvc.perform(get(BASE))
				.andExpect(jsonPath("$", hasSize(1)))
				.andExpect(jsonPath("$[0].label").value("GitHub"))
				.andExpect(jsonPath("$[0].sortOrder").value(1));
	}
}
