package com.akin.portfolio.domain.profile;

import static org.hamcrest.Matchers.containsInAnyOrder;
import static org.hamcrest.Matchers.nullValue;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.security.test.context.support.WithAnonymousUser;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;
import org.springframework.transaction.annotation.Transactional;

/**
 * T10-1 — 관리자 프로필 API (GET·PUT /api/admin/profile). dev DB 기본 프로필로 확인, 테스트마다 되돌린다.
 * JWT 로그인(T11-1) 전이라 @WithMockUser로 로그인 상태를 흉내 낸다.
 */
@SpringBootTest
@AutoConfigureMockMvc
@Transactional
@WithMockUser
class ProfileControllerTest {

	private static final String URL = "/api/admin/profile";

	private static final String VALID = """
			{
			  "nameKo": " 이준형 ",
			  "nameEn": "JUNHYUNG LEE",
			  "title": "Backend Developer",
			  "tagline": "새 한 줄 문구",
			  "summary": "새 소개 문단",
			  "email": "ksna0303@naver.com",
			  "photoUrl": "https://res.cloudinary.com/demo/me.webp",
			  "resumeUrl": ""
			}
			""";

	@Autowired
	private MockMvc mockMvc;

	private ResultActions putJson(String json) throws Exception {
		return mockMvc.perform(put(URL).contentType(MediaType.APPLICATION_JSON).content(json));
	}

	@Test
	@WithAnonymousUser
	void 로그인하지_않으면_401() throws Exception {
		mockMvc.perform(get(URL)).andExpect(status().isUnauthorized()).andExpect(jsonPath("$.code").value("UNAUTHORIZED"));
		putJson(VALID).andExpect(status().isUnauthorized());
	}

	@Test
	void 조회하면_기본_프로필() throws Exception {
		mockMvc.perform(get(URL))
				.andExpect(status().isOk())
				.andExpect(jsonPath("$.nameKo").value("이준형"))
				.andExpect(jsonPath("$.title").value("Backend Developer"))
				.andExpect(jsonPath("$.photoUrl").value(nullValue()))
				.andExpect(jsonPath("$.updatedAt").exists())
				.andExpect(jsonPath("$.id").doesNotExist());
	}

	@Test
	void 수정하면_200과_바뀐_값() throws Exception {
		putJson(VALID)
				.andExpect(status().isOk())
				.andExpect(jsonPath("$.nameKo").value("이준형")) // 앞뒤 공백 정리
				.andExpect(jsonPath("$.tagline").value("새 한 줄 문구"))
				.andExpect(jsonPath("$.photoUrl").value("https://res.cloudinary.com/demo/me.webp"))
				.andExpect(jsonPath("$.resumeUrl").value(nullValue())); // 빈 주소 → null

		mockMvc.perform(get(URL)).andExpect(jsonPath("$.summary").value("새 소개 문단"));
	}

	@Test
	void 선택_칸을_빼면_문구는_빈_문자열_주소는_null() throws Exception {
		putJson("""
				{ "nameKo": "이준형", "nameEn": "JUNHYUNG LEE", "title": "Backend Developer", "email": "a@b.co" }
				""")
				.andExpect(status().isOk())
				.andExpect(jsonPath("$.tagline").value(""))
				.andExpect(jsonPath("$.summary").value(""))
				.andExpect(jsonPath("$.photoUrl").value(nullValue()));
	}

	@Test
	void 잘못된_값은_400과_필드별_메시지() throws Exception {
		putJson("""
				{
				  "nameKo": "",
				  "nameEn": "%s",
				  "title": "Backend Developer",
				  "email": "not-an-email",
				  "photoUrl": "javascript:alert(1)",
				  "resumeUrl": "ftp://x/resume.pdf"
				}
				""".formatted("A".repeat(101)))
				.andExpect(status().isBadRequest())
				.andExpect(jsonPath("$.code").value("INVALID_INPUT"))
				.andExpect(jsonPath("$.errors[*].field",
						containsInAnyOrder("nameKo", "nameEn", "email", "photoUrl", "resumeUrl")))
				.andExpect(jsonPath("$.errors[?(@.field == 'email')].message")
						.value("이메일 형식을 확인해 주세요. (예: name@example.com)"));
	}

	@Test
	void 이메일_형식_경계값() throws Exception {
		for (String bad : new String[] {"a@b", "a b@c.com", "@c.com", "a@@c.com"}) {
			putJson(VALID.replace("ksna0303@naver.com", bad))
					.andExpect(status().isBadRequest())
					.andExpect(jsonPath("$.errors[0].field").value("email"));
		}
	}

	@Test
	void 프로필은_만들_수_없다_POST는_405() throws Exception {
		mockMvc.perform(post(URL).contentType(MediaType.APPLICATION_JSON).content(VALID))
				.andExpect(status().isMethodNotAllowed())
				.andExpect(jsonPath("$.code").value("METHOD_NOT_ALLOWED"));
	}
}
