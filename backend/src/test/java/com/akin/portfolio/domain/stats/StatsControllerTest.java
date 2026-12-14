package com.akin.portfolio.domain.stats;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.akin.portfolio.domain.track.Device;
import com.akin.portfolio.domain.track.PageView;
import com.akin.portfolio.domain.track.PageViewRepository;
import java.time.LocalDate;
import org.hamcrest.Matchers;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.security.test.context.support.WithAnonymousUser;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;

/** TA-3 — GET /api/admin/stats. dev 설정 그대로, 테스트마다 기록을 되돌린다 */
@SpringBootTest
@AutoConfigureMockMvc
@Transactional
@WithMockUser
class StatsControllerTest {

	private static final String URL = "/api/admin/stats";

	@Autowired
	private MockMvc mockMvc;

	@Autowired
	private PageViewRepository pageViews;

	@Test
	void 기간을_안_주면_오늘까지_30일() throws Exception {
		LocalDate today = LocalDate.now();

		mockMvc.perform(get(URL))
				.andExpect(status().isOk())
				.andExpect(jsonPath("$.from").value(today.minusDays(29).toString()))
				.andExpect(jsonPath("$.to").value(today.toString()))
				.andExpect(jsonPath("$.daily.length()").value(30))
				.andExpect(jsonPath("$.totals.visits").value(0))
				.andExpect(jsonPath("$.devices.DESKTOP").value(0))
				.andExpect(jsonPath("$.devices.MOBILE").value(0))
				.andExpect(jsonPath("$.devices.TABLET").value(0));
	}

	@Test
	void 응답_모양이_3_9_명세와_같다() throws Exception {
		LocalDate day = LocalDate.of(2026, 12, 1);
		String hash = "a".repeat(64);
		pageViews.save(new PageView(day.atTime(10, 0), "/projects/akin-portfolio", "akin-portfolio", null, "toss",
				Device.MOBILE, true, hash));
		pageViews.save(new PageView(day.atTime(10, 1), "/about", null, null, "toss", Device.MOBILE, false, hash));

		mockMvc.perform(get(URL).param("from", "2026-12-01").param("to", "2026-12-02"))
				.andExpect(status().isOk())
				.andExpect(jsonPath("$.from").value("2026-12-01"))
				.andExpect(jsonPath("$.to").value("2026-12-02"))
				.andExpect(jsonPath("$.totals.visits").value(1))
				.andExpect(jsonPath("$.totals.views").value(2))
				.andExpect(jsonPath("$.totals.visitors").value(1))
				.andExpect(jsonPath("$.daily[0].date").value("2026-12-01"))
				.andExpect(jsonPath("$.daily[0].views").value(2))
				.andExpect(jsonPath("$.daily[1].views").value(0))
				.andExpect(jsonPath("$.projects[0].slug").value("akin-portfolio"))
				.andExpect(jsonPath("$.projects[0].title").value("Akin Portfolio"))
				.andExpect(jsonPath("$.projects[0].views").value(1))
				.andExpect(jsonPath("$.referrers[0].host").value(Matchers.nullValue()))
				.andExpect(jsonPath("$.referrers[0]", Matchers.hasKey("host")))
				.andExpect(jsonPath("$.referrers[0].visits").value(1))
				.andExpect(jsonPath("$.devices.MOBILE").value(2))
				.andExpect(jsonPath("$.refs[0].tag").value("toss"))
				.andExpect(jsonPath("$.refs[0].visits").value(1))
				.andExpect(jsonPath("$.refs[0].views").value(2))
				.andExpect(jsonPath("$.refs[0].firstViewedAt").value("2026-12-01T10:00:00"))
				.andExpect(jsonPath("$.refs[0].lastViewedAt").value("2026-12-01T10:01:00"))
				.andExpect(jsonPath("$.refs[0].pages.length()").value(2))
				.andExpect(jsonPath("$.pages.length()").value(2))
				.andExpect(jsonPath("$.pages[0].views").value(1));
	}

	@Test
	void 기간이_틀리면_400_INVALID_RANGE() throws Exception {
		mockMvc.perform(get(URL).param("from", "2026-12-10").param("to", "2026-12-01"))
				.andExpect(status().isBadRequest())
				.andExpect(jsonPath("$.code").value("INVALID_RANGE"));
		mockMvc.perform(get(URL).param("from", "2025-01-01").param("to", "2026-12-01"))
				.andExpect(status().isBadRequest())
				.andExpect(jsonPath("$.code").value("INVALID_RANGE"));
		mockMvc.perform(get(URL).param("from", "12/01"))
				.andExpect(status().isBadRequest())
				.andExpect(jsonPath("$.code").value("INVALID_RANGE"));
	}

	@Test
	@WithAnonymousUser
	void 로그인_안_하면_401() throws Exception {
		mockMvc.perform(get(URL)).andExpect(status().isUnauthorized());
	}
}
