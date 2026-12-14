package com.akin.portfolio.domain.track;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.Set;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;

/** TA-2 — 방문 기록 값 규칙 (경로·유입 도메인·ref·봇·기기). 스프링 없이 */
class TrackRulesTest {

	private static final Set<String> SITE = Set.of("akin.vercel.app");

	private static final String CHROME_PC =
			"Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36";
	private static final String IPHONE =
			"Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148 Safari/604.1";
	private static final String ANDROID_PHONE =
			"Mozilla/5.0 (Linux; Android 14; SM-S921N) AppleWebKit/537.36 Chrome/131.0 Mobile Safari/537.36";
	private static final String ANDROID_TABLET =
			"Mozilla/5.0 (Linux; Android 14; SM-X710) AppleWebKit/537.36 Chrome/131.0 Safari/537.36";
	private static final String IPAD =
			"Mozilla/5.0 (iPad; CPU OS 17_0 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148 Safari/604.1";

	@ParameterizedTest
	@ValueSource(strings = {"/", "/about", "/projects", "/contact"})
	void 사이트_경로는_그대로_받고_프로젝트_slug는_없다(String path) {
		assertThat(TrackRules.sitePath(path)).contains(new TrackRules.SitePath(path, null));
	}

	@Test
	void 프로젝트_상세는_slug를_뽑고_쿼리와_해시는_뗀다() {
		assertThat(TrackRules.sitePath("/projects/akin-portfolio?ref=toss#top"))
				.contains(new TrackRules.SitePath("/projects/akin-portfolio", "akin-portfolio"));
	}

	@ParameterizedTest
	@ValueSource(strings = {"", "about", "/admin", "/admin/projects", "/about/", "/projects/", "/projects/Akin",
			"/projects/a--b", "/projects/a/b", "/unknown", "//evil.com", "/ABOUT"})
	void 사이트에_없는_모양의_경로는_받지_않는다(String path) {
		assertThat(TrackRules.sitePath(path)).isEmpty();
	}

	@Test
	void 너무_긴_경로와_slug는_받지_않는다() {
		assertThat(TrackRules.sitePath("/projects/" + "a".repeat(100))).isPresent();
		assertThat(TrackRules.sitePath("/projects/" + "a".repeat(101))).isEmpty();
		assertThat(TrackRules.sitePath(null)).isEmpty();
	}

	@Test
	void 유입_경로는_도메인만_www를_떼고_소문자로() {
		assertThat(TrackRules.referrerHost("https://www.Google.com/search?q=이준형", SITE)).isEqualTo("google.com");
		assertThat(TrackRules.referrerHost("http://career.example.co.kr:8080/jobs/1", SITE))
				.isEqualTo("career.example.co.kr");
	}

	@Test
	void 같은_사이트_형식_틀림_http_아님_빈_값은_null() {
		assertThat(TrackRules.referrerHost("https://akin.vercel.app/projects", SITE)).isNull();
		assertThat(TrackRules.referrerHost("https://www.akin.vercel.app/", SITE)).isNull();
		assertThat(TrackRules.referrerHost("not a url", SITE)).isNull();
		assertThat(TrackRules.referrerHost("android-app://com.google.android.gm/", SITE)).isNull();
		assertThat(TrackRules.referrerHost("javascript:alert(1)", SITE)).isNull();
		assertThat(TrackRules.referrerHost("", SITE)).isNull();
		assertThat(TrackRules.referrerHost(null, SITE)).isNull();
	}

	@Test
	void ref는_소문자로_바꾸고_규칙에_맞을_때만() {
		assertThat(TrackRules.refTag("Toss")).isEqualTo("toss");
		assertThat(TrackRules.refTag("kakao-bank-2026")).isEqualTo("kakao-bank-2026");
		assertThat(TrackRules.refTag("a".repeat(50))).hasSize(50);
		assertThat(TrackRules.refTag("a".repeat(51))).isNull();
		assertThat(TrackRules.refTag("토스")).isNull();
		assertThat(TrackRules.refTag("toss<script>")).isNull();
		assertThat(TrackRules.refTag("")).isNull();
		assertThat(TrackRules.refTag(null)).isNull();
	}

	@ParameterizedTest
	@ValueSource(strings = {
			"Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)",
			"Mozilla/5.0 (compatible; Yeti/1.1; +https://naver.me/spd) NaverBot",
			"facebookexternalhit/1.1 (+http://www.facebook.com/externalhit_uatext.php)",
			"Slackbot-LinkExpanding 1.0 (+https://api.slack.com/robots)",
			"Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 HeadlessChrome/131.0 Safari/537.36",
			"Mozilla/5.0 (Linux; Android 11) Chrome-Lighthouse",
			"curl/8.5.0", "python-requests/2.32", "Java/21", "Go-http-client/1.1", "UptimeRobot/2.0",
			"", "   "})
	void 봇_자동_도구_빈_UA는_제외(String userAgent) {
		assertThat(TrackRules.isExcludedAgent(userAgent)).isTrue();
	}

	@Test
	void 일반_브라우저는_제외하지_않는다() {
		assertThat(TrackRules.isExcludedAgent(null)).isTrue();
		assertThat(TrackRules.isExcludedAgent(CHROME_PC)).isFalse();
		assertThat(TrackRules.isExcludedAgent(IPHONE)).isFalse();
		assertThat(TrackRules.isExcludedAgent(ANDROID_TABLET)).isFalse();
	}

	@Test
	void 기기는_UA로_PC_휴대폰_태블릿() {
		assertThat(TrackRules.device(CHROME_PC)).isEqualTo(Device.DESKTOP);
		assertThat(TrackRules.device(IPHONE)).isEqualTo(Device.MOBILE);
		assertThat(TrackRules.device(ANDROID_PHONE)).isEqualTo(Device.MOBILE);
		assertThat(TrackRules.device(ANDROID_TABLET)).isEqualTo(Device.TABLET);
		assertThat(TrackRules.device(IPAD)).isEqualTo(Device.TABLET);
		assertThat(TrackRules.device(null)).isEqualTo(Device.DESKTOP);
	}
}
