package com.akin.portfolio.domain.stats;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import com.akin.portfolio.domain.project.ProjectRepository;
import com.akin.portfolio.domain.stats.dto.StatsResponse;
import com.akin.portfolio.domain.track.Device;
import com.akin.portfolio.domain.track.PageView;
import com.akin.portfolio.domain.track.PageViewRepository;
import com.akin.portfolio.global.config.JpaAuditingConfig;
import com.akin.portfolio.global.error.BusinessException;
import com.akin.portfolio.global.error.ErrorCode;
import java.time.Clock;
import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.util.List;
import java.util.Map;
import org.assertj.core.api.ThrowableAssert.ThrowingCallable;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.data.jpa.test.autoconfigure.DataJpaTest;
import org.springframework.boot.jdbc.test.autoconfigure.AutoConfigureTestDatabase;
import org.springframework.context.annotation.Import;

/**
 * TA-3 — StatsService. 진짜 DB(page_view + dev 샘플 프로젝트), 테스트마다 되돌린다.
 * "오늘"은 2026-12-14(한국)로 고정.
 */
@DataJpaTest
@AutoConfigureTestDatabase(replace = AutoConfigureTestDatabase.Replace.NONE)
@Import(JpaAuditingConfig.class)
class StatsServiceTest {

	private static final ZoneId ZONE = ZoneId.of("Asia/Seoul");
	private static final LocalDate TODAY = LocalDate.of(2026, 12, 14);
	private static final String A = "a".repeat(64);
	private static final String B = "b".repeat(64);
	private static final String C = "c".repeat(64);

	@Autowired
	private PageViewRepository pageViews;

	@Autowired
	private PageViewStatsRepository statsRepository;

	@Autowired
	private ProjectRepository projectRepository;

	private StatsService service;

	@BeforeEach
	void setUp() {
		Clock clock = Clock.fixed(Instant.parse("2026-12-14T05:00:00Z"), ZONE); // 한국 14시
		service = new StatsService(statsRepository, projectRepository, clock);
	}

	/** 기록 1행 — 꼭 필요한 값만 받고 나머지는 기본값 */
	private void view(LocalDateTime at, String path, boolean entry, String hash) {
		view(at, path, entry, hash, null, null, Device.DESKTOP);
	}

	private void view(LocalDateTime at, String path, boolean entry, String hash, String referrer, String ref,
			Device device) {
		String slug = path.startsWith("/projects/") ? path.substring("/projects/".length()) : null;
		pageViews.save(new PageView(at, path, slug, referrer, ref, device, entry, hash));
	}

	private static LocalDateTime at(int day, int hour, int minute) {
		return LocalDateTime.of(2026, 12, day, hour, minute);
	}

	private static void assertRangeError(ThrowingCallable call) {
		assertThatThrownBy(call).isInstanceOf(BusinessException.class)
				.extracting(e -> ((BusinessException) e).getErrorCode()).isEqualTo(ErrorCode.INVALID_RANGE);
	}

	@Test
	void 기간을_안_주면_오늘까지_30일_모든_날짜가_0으로() {
		StatsResponse stats = service.getStats(null, null);

		assertThat(stats.from()).isEqualTo(LocalDate.of(2026, 11, 15));
		assertThat(stats.to()).isEqualTo(TODAY);
		assertThat(stats.daily()).hasSize(30);
		assertThat(stats.daily().getFirst().date()).isEqualTo(stats.from());
		assertThat(stats.daily().getLast().date()).isEqualTo(TODAY);
		assertThat(stats.daily()).allSatisfy(day -> assertThat(day.views()).isZero());
		assertThat(stats.totals()).isEqualTo(new StatsResponse.Totals(0, 0, 0));
		assertThat(stats.projects()).isEmpty();
		assertThat(stats.referrers()).isEmpty();
		assertThat(stats.devices()).containsExactly(
				Map.entry(Device.DESKTOP, 0L), Map.entry(Device.MOBILE, 0L), Map.entry(Device.TABLET, 0L));
		assertThat(stats.refs()).isEmpty();
		assertThat(stats.pages()).isEmpty();
	}

	@Test
	void 하나만_주면_다른_쪽을_30일로_채운다() {
		assertThat(service.range("2026-12-01", null))
				.isEqualTo(new StatsService.Range(LocalDate.of(2026, 12, 1), LocalDate.of(2026, 12, 30)));
		assertThat(service.range(null, "2026-12-10"))
				.isEqualTo(new StatsService.Range(LocalDate.of(2026, 11, 11), LocalDate.of(2026, 12, 10)));
		assertThat(service.range("2026-12-14", "2026-12-14").from()).isEqualTo(TODAY);
	}

	@Test
	void 날짜별_방문_조회_순방문자와_빈_날은_0() {
		view(at(12, 9, 0), "/", true, A);
		view(at(12, 9, 1), "/about", false, A);
		view(at(12, 10, 0), "/", true, B);
		view(at(14, 23, 59), "/", true, A);

		StatsResponse stats = service.getStats("2026-12-12", "2026-12-14");

		assertThat(stats.daily()).containsExactly(
				new StatsResponse.Daily(LocalDate.of(2026, 12, 12), 2, 3, 2),
				new StatsResponse.Daily(LocalDate.of(2026, 12, 13), 0, 0, 0),
				new StatsResponse.Daily(LocalDate.of(2026, 12, 14), 1, 1, 1));
		assertThat(stats.totals()).as("순방문자 합계는 날짜별 합 — 같은 사람이 이틀 오면 2")
				.isEqualTo(new StatsResponse.Totals(3, 4, 3));
	}

	@Test
	void 기간_경계는_from_0시부터_to_23시59분까지() {
		view(at(11, 23, 59), "/", true, A);
		view(at(12, 0, 0), "/", true, A);
		view(at(13, 23, 59), "/", true, A);
		view(at(14, 0, 0), "/", true, A);

		StatsResponse stats = service.getStats("2026-12-12", "2026-12-13");

		assertThat(stats.totals().views()).isEqualTo(2);
	}

	@Test
	void 프로젝트별_조회_수는_많은_순_지운_프로젝트는_제목_없이() {
		view(at(14, 9, 0), "/projects/second-project", true, A);
		view(at(14, 9, 1), "/projects/akin-portfolio", false, A);
		view(at(14, 9, 2), "/projects/akin-portfolio", false, B);
		view(at(14, 9, 3), "/projects/deleted-one", false, B);
		view(at(14, 9, 4), "/projects", false, B);

		assertThat(service.getStats(null, null).projects()).containsExactly(
				new StatsResponse.ProjectViews("akin-portfolio", "Akin Portfolio", 2),
				new StatsResponse.ProjectViews("deleted-one", null, 1),
				new StatsResponse.ProjectViews("second-project",
						projectRepository.findBySlugIn(List.of("second-project")).getFirst().getTitle(), 1));
	}

	@Test
	void 유입_경로는_방문만_세고_직접_입력은_host_null_많은_순_10개() {
		view(at(14, 9, 0), "/", true, A, "google.com", null, Device.DESKTOP);
		view(at(14, 9, 1), "/", true, B, "google.com", null, Device.DESKTOP);
		view(at(14, 9, 2), "/about", false, B, "google.com", null, Device.DESKTOP); // 방문 아님
		view(at(14, 9, 3), "/", true, C, null, null, Device.DESKTOP);
		for (int i = 0; i < 11; i++) {
			view(at(14, 10, i), "/", true, C, "site" + (char) ('a' + i) + ".com", null, Device.DESKTOP);
		}

		List<StatsResponse.Referrer> referrers = service.getStats(null, null).referrers();

		assertThat(referrers).hasSize(10);
		assertThat(referrers.get(0)).isEqualTo(new StatsResponse.Referrer("google.com", 2));
		assertThat(referrers.get(1)).as("같은 수면 이름 순, NULL은 뒤로").isEqualTo(new StatsResponse.Referrer("sitea.com", 1));
		assertThat(referrers).extracting(StatsResponse.Referrer::host).doesNotContainNull();
	}

	@Test
	void 직접_입력도_한_줄로_나온다() {
		view(at(14, 9, 0), "/", true, A, null, null, Device.DESKTOP);
		view(at(14, 9, 1), "/", true, B, null, null, Device.DESKTOP);
		view(at(14, 9, 2), "/", true, C, "google.com", null, Device.DESKTOP);

		assertThat(service.getStats(null, null).referrers()).containsExactly(
				new StatsResponse.Referrer(null, 2), new StatsResponse.Referrer("google.com", 1));
	}

	@Test
	void 기기별_조회_수는_세_기기_모두() {
		view(at(14, 9, 0), "/", true, A, null, null, Device.MOBILE);
		view(at(14, 9, 1), "/about", false, A, null, null, Device.MOBILE);
		view(at(14, 9, 2), "/", true, B, null, null, Device.DESKTOP);

		assertThat(service.getStats(null, null).devices()).containsExactly(
				Map.entry(Device.DESKTOP, 1L), Map.entry(Device.MOBILE, 2L), Map.entry(Device.TABLET, 0L));
	}

	@Test
	void ref별_방문_조회_처음_마지막_시각과_본_페이지() {
		view(at(12, 9, 0), "/", true, A, null, "toss", Device.DESKTOP);
		view(at(14, 9, 1), "/projects/akin-portfolio", false, A, null, "toss", Device.DESKTOP);
		view(at(14, 9, 2), "/projects/akin-portfolio", false, A, null, "toss", Device.DESKTOP);
		view(at(14, 9, 3), "/", true, B, null, "kakao", Device.DESKTOP);
		view(at(14, 9, 4), "/", true, B, null, "kakao", Device.DESKTOP);
		view(at(14, 9, 5), "/about", true, C, null, null, Device.DESKTOP); // ref 없음

		assertThat(service.getStats(null, null).refs()).containsExactly(
				new StatsResponse.Ref("kakao", 2, 2, at(14, 9, 3), at(14, 9, 4),
						List.of(new StatsResponse.RefPage("/", 2))),
				new StatsResponse.Ref("toss", 1, 3, at(12, 9, 0), at(14, 9, 2), List.of(
						new StatsResponse.RefPage("/projects/akin-portfolio", 2),
						new StatsResponse.RefPage("/", 1))));
	}

	@Test
	void 많이_본_페이지는_조회_많은_순_10개() {
		view(at(14, 9, 0), "/about", false, A);
		view(at(14, 9, 1), "/about", false, B);
		view(at(14, 9, 2), "/", true, A);
		for (int i = 0; i < 10; i++) {
			view(at(14, 10, i), "/projects/p" + i, false, C);
		}

		List<StatsResponse.PageViews> pages = service.getStats(null, null).pages();

		assertThat(pages).hasSize(10);
		assertThat(pages.get(0)).isEqualTo(new StatsResponse.PageViews("/about", 2));
		assertThat(pages.get(1)).as("같은 수면 경로 순").isEqualTo(new StatsResponse.PageViews("/", 1));
	}

	@ParameterizedTest
	@CsvSource(nullValues = "null", value = {
			"2026-12-10, 2026-12-01", // from > to
			"2025-12-13, 2026-12-14", // 367일
			"2026/12/01, null",
			"2026-12-1, null",
			"null, 2026-13-01",
			"yesterday, null"})
	void 기간이_틀리면_INVALID_RANGE(String from, String to) {
		assertRangeError(() -> service.getStats(from, to));
	}

	@Test
	void 딱_366일은_된다() {
		StatsResponse stats = service.getStats("2025-12-14", "2026-12-14");

		assertThat(stats.daily()).hasSize(366);
	}
}
