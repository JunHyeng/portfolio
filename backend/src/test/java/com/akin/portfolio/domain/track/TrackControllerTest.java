package com.akin.portfolio.domain.track;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;
import org.springframework.transaction.annotation.Transactional;

/**
 * TA-2 — POST /api/public/track. dev 설정 + 기록 켬(app.track.enabled=true), 로그인 없이.
 * 테스트마다 DB를 되돌리고 속도 제한 칸을 비운다.
 */
@SpringBootTest(properties = "app.track.enabled=true")
@AutoConfigureMockMvc
@Transactional
class TrackControllerTest {

	private static final String URL = "/api/public/track";
	private static final String UA =
			"Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36";
	private static final String BODY = "{\"path\":\"/projects/akin-portfolio\",\"ref\":\"toss\",\"entry\":true}";

	@Autowired
	private MockMvc mockMvc;

	@Autowired
	private PageViewRepository pageViews;

	@Autowired
	private TrackRateLimiter rateLimiter;

	@BeforeEach
	void setUp() {
		rateLimiter.reset();
	}

	/** sendBeacon이 보내는 모양: text/plain;charset=UTF-8 */
	private static MockHttpServletRequestBuilder beacon(String body) {
		return post(URL).contentType("text/plain;charset=UTF-8").header(HttpHeaders.USER_AGENT, UA).content(body);
	}

	private ResultActions perform(MockHttpServletRequestBuilder request) throws Exception {
		return mockMvc.perform(request);
	}

	@Test
	void text_plain_JSON이면_로그인_없이_204_본문_없이_저장() throws Exception {
		perform(beacon(BODY)).andExpect(status().isNoContent()).andExpect(content().string(""));

		PageView view = pageViews.findAll().getFirst();
		assertThat(view.getPath()).isEqualTo("/projects/akin-portfolio");
		assertThat(view.getProjectSlug()).isEqualTo("akin-portfolio");
		assertThat(view.getRefTag()).isEqualTo("toss");
		assertThat(view.isEntry()).isTrue();
		assertThat(view.getDevice()).isEqualTo(Device.DESKTOP);
	}

	@Test
	void application_json도_받는다() throws Exception {
		perform(post(URL).contentType(MediaType.APPLICATION_JSON).header(HttpHeaders.USER_AGENT, UA).content(BODY))
				.andExpect(status().isNoContent());
		assertThat(pageViews.count()).isEqualTo(1);
	}

	@Test
	void 그_밖의_형식은_415() throws Exception {
		perform(post(URL).contentType(MediaType.APPLICATION_FORM_URLENCODED).header(HttpHeaders.USER_AGENT, UA)
				.content("path=/"))
				.andExpect(status().isUnsupportedMediaType());
		assertThat(pageViews.count()).isZero();
	}

	@Test
	void 형식이_틀리면_400_INVALID_TRACK() throws Exception {
		perform(beacon("{\"path\":\"/admin/projects\"}"))
				.andExpect(status().isBadRequest())
				.andExpect(jsonPath("$.code").value("INVALID_TRACK"));
		perform(beacon("not json")).andExpect(status().isBadRequest()).andExpect(jsonPath("$.code").value("INVALID_TRACK"));
		perform(beacon("")).andExpect(status().isBadRequest()).andExpect(jsonPath("$.code").value("INVALID_TRACK"));

		assertThat(pageViews.count()).isZero();
	}

	@Test
	void 본문이_2KB를_넘으면_413() throws Exception {
		String padded = "{\"path\":\"/\",\"x\":\"" + "a".repeat(TrackController.MAX_BODY_BYTES) + "\"}";

		perform(beacon(padded))
				.andExpect(status().isContentTooLarge())
				.andExpect(jsonPath("$.code").value("TRACK_TOO_LARGE"));
		assertThat(pageViews.count()).isZero();
	}

	@Test
	void 딱_2KB는_받는다() throws Exception {
		String prefix = "{\"path\":\"/\",\"x\":\"";
		String body = prefix + "a".repeat(TrackController.MAX_BODY_BYTES - prefix.length() - 2) + "\"}";
		assertThat(body).hasSize(TrackController.MAX_BODY_BYTES);

		perform(beacon(body)).andExpect(status().isNoContent());
		assertThat(pageViews.count()).isEqualTo(1);
	}

	@Test
	void 봇은_204지만_저장하지_않는다() throws Exception {
		perform(post(URL).contentType(MediaType.TEXT_PLAIN)
				.header(HttpHeaders.USER_AGENT, "Mozilla/5.0 (compatible; Googlebot/2.1)").content(BODY))
				.andExpect(status().isNoContent());
		perform(post(URL).contentType(MediaType.TEXT_PLAIN).content(BODY)) // UA 없음
				.andExpect(status().isNoContent());

		assertThat(pageViews.count()).isZero();
	}

	@Test
	void 같은_방문자_31번째는_429_TRACK_TOO_MANY() throws Exception {
		for (int i = 0; i < TrackRateLimiter.PER_VISITOR_PER_MINUTE; i++) {
			perform(beacon(BODY)).andExpect(status().isNoContent());
		}

		perform(beacon(BODY))
				.andExpect(status().isTooManyRequests())
				.andExpect(jsonPath("$.code").value("TRACK_TOO_MANY"));
		assertThat(pageViews.count()).isEqualTo(30);
	}

	@Test
	void 방문자는_X_Forwarded_For의_첫_값으로_구분() throws Exception {
		perform(beacon(BODY).header("X-Forwarded-For", "203.0.113.7, 10.0.0.1")).andExpect(status().isNoContent());
		perform(beacon(BODY).header("X-Forwarded-For", "203.0.113.7, 10.0.0.2")).andExpect(status().isNoContent());
		perform(beacon(BODY).header("X-Forwarded-For", "198.51.100.1, 10.0.0.1")).andExpect(status().isNoContent());

		var hashes = pageViews.findAll(Sort.by("id")).stream().map(PageView::getVisitorHash).toList();
		assertThat(hashes.get(1)).as("첫 값이 같으면 같은 방문자").isEqualTo(hashes.get(0));
		assertThat(hashes.get(2)).as("첫 값이 다르면 다른 방문자").isNotEqualTo(hashes.get(0));
	}

	@Test
	void 허용_출처의_요청에는_CORS_헤더가_붙고_다른_출처는_403() throws Exception {
		perform(beacon(BODY).header(HttpHeaders.ORIGIN, "http://localhost:5173"))
				.andExpect(status().isNoContent())
				.andExpect(header().string(HttpHeaders.ACCESS_CONTROL_ALLOW_ORIGIN, "http://localhost:5173"));
		perform(beacon(BODY).header(HttpHeaders.ORIGIN, "https://evil.example.com"))
				.andExpect(status().isForbidden());

		assertThat(pageViews.count()).isEqualTo(1);
	}

	@Test
	void GET은_405() throws Exception {
		perform(get(URL)).andExpect(status().isMethodNotAllowed());
	}
}
