package com.akin.portfolio.domain.track;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import com.akin.portfolio.global.config.CorsProperties;
import com.akin.portfolio.global.config.JpaAuditingConfig;
import com.akin.portfolio.global.error.BusinessException;
import com.akin.portfolio.global.error.ErrorCode;
import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.util.List;
import org.assertj.core.api.ThrowableAssert.ThrowingCallable;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.data.jpa.test.autoconfigure.DataJpaTest;
import org.springframework.boot.jdbc.test.autoconfigure.AutoConfigureTestDatabase;
import org.springframework.context.annotation.Import;
import org.springframework.data.domain.Sort;
import org.springframework.jdbc.core.JdbcTemplate;
import tools.jackson.databind.json.JsonMapper;

/** TA-2 — TrackService. 진짜 DB(page_view·daily_salt) + 움직이는 시계, 테스트마다 되돌린다 */
@DataJpaTest
@AutoConfigureTestDatabase(replace = AutoConfigureTestDatabase.Replace.NONE)
@Import(JpaAuditingConfig.class)
class TrackServiceTest {

	private static final ZoneId ZONE = ZoneId.of("Asia/Seoul");
	private static final String IP = "203.0.113.7";
	private static final String UA =
			"Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36";
	private static final String IPHONE =
			"Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148 Safari/604.1";

	private static final class MovableClock extends Clock {
		private Instant now = Instant.parse("2026-12-14T01:00:00Z"); // 한국 10시

		void advance(Duration duration) {
			now = now.plus(duration);
		}

		@Override
		public Instant instant() {
			return now;
		}

		@Override
		public ZoneId getZone() {
			return ZONE;
		}

		@Override
		public Clock withZone(ZoneId zone) {
			return this;
		}
	}

	@Autowired
	private PageViewRepository pageViews;

	@Autowired
	private DailySaltRepository salts;

	@Autowired
	private JdbcTemplate jdbc;

	private final MovableClock clock = new MovableClock();

	private TrackService service(boolean enabled) {
		return new TrackService(pageViews, salts, new DailySaltStore(salts), new TrackRateLimiter(clock),
				new TrackProperties(enabled), new CorsProperties(List.of("https://akin.vercel.app")),
				JsonMapper.builder().build(), clock);
	}

	private TrackService service;

	private List<PageView> views() {
		return pageViews.findAll(Sort.by("id"));
	}

	@BeforeEach
	void setUp() {
		service = service(true);
	}

	private static void assertError(ThrowingCallable call, ErrorCode code) {
		assertThatThrownBy(call).isInstanceOf(BusinessException.class)
				.extracting(e -> ((BusinessException) e).getErrorCode()).isEqualTo(code);
	}

	private static String body(String path) {
		return "{\"path\":\"" + path + "\"}";
	}

	@Test
	void 기록하면_다듬은_값과_서버가_정한_값으로_1행() {
		boolean saved = service.track("""
				{ "path": "/projects/akin-portfolio?x=1", "referrer": "https://www.google.com/search?q=1",
				  "ref": "Toss", "entry": true, "unknown": 1 }""", IP, IPHONE);

		assertThat(saved).isTrue();
		PageView view = views().getFirst();
		assertThat(view.getViewedAt()).isEqualTo(LocalDateTime.of(2026, 12, 14, 10, 0));
		assertThat(view.getPath()).isEqualTo("/projects/akin-portfolio");
		assertThat(view.getProjectSlug()).isEqualTo("akin-portfolio");
		assertThat(view.getReferrerHost()).isEqualTo("google.com");
		assertThat(view.getRefTag()).isEqualTo("toss");
		assertThat(view.getDevice()).isEqualTo(Device.MOBILE);
		assertThat(view.isEntry()).isTrue();
		assertThat(view.getVisitorHash()).matches("[0-9a-f]{64}");
	}

	@Test
	void 선택_칸이_없으면_NULL과_entry_false() {
		service.track(body("/about"), IP, UA);

		PageView view = views().getFirst();
		assertThat(view.getProjectSlug()).isNull();
		assertThat(view.getReferrerHost()).isNull();
		assertThat(view.getRefTag()).isNull();
		assertThat(view.isEntry()).isFalse();
		assertThat(view.getDevice()).isEqualTo(Device.DESKTOP);
	}

	@Test
	void 틀린_ref와_같은_사이트_referrer는_오류가_아니라_NULL() {
		service.track("""
				{ "path": "/", "referrer": "https://akin.vercel.app/about", "ref": "토스!" }""", IP, UA);

		PageView view = views().getFirst();
		assertThat(view.getReferrerHost()).isNull();
		assertThat(view.getRefTag()).isNull();
	}

	@Test
	void IP와_UA_원본은_어디에도_저장하지_않는다() {
		service.track(body("/"), IP, UA);

		String row = jdbc.queryForMap("SELECT * FROM page_view").toString();
		assertThat(row).doesNotContain(IP).doesNotContain("Mozilla").doesNotContain("Chrome");
		assertThat(views().getFirst().getVisitorHash()).isNotEqualTo(TrackService.visitorHash(IP, UA, ""));
	}

	@Test
	void 같은_날_같은_사람은_같은_해시_다른_사람은_다른_해시() {
		service.track(body("/"), IP, UA);
		service.track(body("/about"), IP, UA);
		service.track(body("/"), "198.51.100.1", UA);
		service.track(body("/"), IP, IPHONE);

		List<String> hashes = views().stream().map(PageView::getVisitorHash).toList();
		assertThat(hashes.get(0)).isEqualTo(hashes.get(1));
		assertThat(hashes.get(2)).as("IP가 다르면").isNotEqualTo(hashes.get(0));
		assertThat(hashes.get(3)).as("UA가 다르면").isNotIn(hashes.get(0), hashes.get(2));
	}

	@Test
	void salt는_그날_1번_만들어_DB에_두고_서버가_다시_켜져도_같은_salt() {
		service.track(body("/"), IP, UA);
		assertThat(salts.count()).isEqualTo(1);
		assertThat(salts.findById(LocalDate.of(2026, 12, 14))).get().extracting(DailySalt::getSalt)
				.asString().hasSize(44);

		TrackService restarted = service(true); // 메모리가 비어 있는 새 서버
		restarted.track(body("/"), IP, UA);

		List<PageView> views = views();
		assertThat(views.get(1).getVisitorHash()).isEqualTo(views.get(0).getVisitorHash());
		assertThat(salts.count()).isEqualTo(1);
	}

	@Test
	void 다음_날은_새_salt라_해시가_바뀌고_지난_salt는_지워진다() {
		service.track(body("/"), IP, UA);
		clock.advance(Duration.ofDays(1));
		service.track(body("/"), IP, UA);

		List<PageView> views = views();
		assertThat(views.get(1).getVisitorHash()).isNotEqualTo(views.get(0).getVisitorHash());
		assertThat(salts.findAll()).extracting(DailySalt::getDay).containsExactly(LocalDate.of(2026, 12, 15));
	}

	@ParameterizedTest
	@ValueSource(strings = {
			"", "not json", "[]", "\"/\"", "{}", "{\"path\":null}", "{\"path\":1}", "{\"path\":\"/admin\"}",
			"{\"path\":\"/admin/projects\"}", "{\"path\":\"/nope\"}", "{\"path\":\"/\",\"entry\":\"yes\"}",
			"{\"path\":\"/\",\"ref\":3}", "{\"path\":\"/\",\"referrer\":{}}"})
	void 형식이_틀리면_INVALID_TRACK이고_저장하지_않는다(String body) {
		assertError(() -> service.track(body, IP, UA), ErrorCode.INVALID_TRACK);
		assertThat(pageViews.count()).isZero();
		assertThat(salts.count()).as("salt도 만들지 않음").isZero();
	}

	@Test
	void 봇과_빈_UA는_저장하지_않는다() {
		assertThat(service.track(body("/"), IP, "Mozilla/5.0 (compatible; Googlebot/2.1)")).isFalse();
		assertThat(service.track(body("/"), IP, null)).isFalse();
		assertThat(service.track(body("/"), IP, "")).isFalse();

		assertThat(pageViews.count()).isZero();
	}

	@Test
	void 꺼져_있으면_검사만_하고_저장하지_않는다() {
		TrackService disabled = service(false);

		assertThat(disabled.track(body("/"), IP, UA)).isFalse();
		assertError(() -> disabled.track(body("/admin"), IP, UA), ErrorCode.INVALID_TRACK);
		assertThat(pageViews.count()).isZero();
	}

	@Test
	void 같은_방문자가_분당_30건을_넘으면_429_그_건은_저장_안_함() {
		for (int i = 0; i < 30; i++) {
			service.track(body("/"), IP, UA);
		}

		assertError(() -> service.track(body("/"), IP, UA), ErrorCode.TRACK_TOO_MANY);
		assertThat(pageViews.count()).isEqualTo(30);
		assertThat(service.track(body("/"), "198.51.100.1", UA)).as("다른 방문자는 됨").isTrue();
	}

	@Test
	void 일년_지난_기록과_지난_salt만_지운다() {
		LocalDateTime today = LocalDateTime.of(2026, 12, 14, 0, 0);
		String hash = "0".repeat(64);
		pageViews.save(new PageView(today.minusDays(365).minusSeconds(1), "/", null, null, null, Device.DESKTOP, true, hash));
		pageViews.save(new PageView(today.minusDays(365), "/about", null, null, null, Device.DESKTOP, true, hash));
		pageViews.save(new PageView(today.plusHours(9), "/contact", null, null, null, Device.DESKTOP, true, hash));
		salts.save(new DailySalt(LocalDate.of(2026, 12, 12), "old"));
		salts.save(new DailySalt(LocalDate.of(2026, 12, 13), "old"));
		salts.save(new DailySalt(LocalDate.of(2026, 12, 14), "today"));

		service.deleteExpired();

		assertThat(views()).extracting(PageView::getPath).containsExactlyInAnyOrder("/about", "/contact");
		assertThat(salts.findAll()).extracting(DailySalt::getSalt).containsExactly("today");
	}
}
