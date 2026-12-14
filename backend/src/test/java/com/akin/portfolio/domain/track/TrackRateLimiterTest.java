package com.akin.portfolio.domain.track;

import static org.assertj.core.api.Assertions.assertThat;

import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.time.ZoneId;
import java.time.ZoneOffset;
import org.junit.jupiter.api.Test;

/** TA-2 — 속도 제한 (방문자 분당 30·전체 600). 시계를 직접 움직여 확인 */
class TrackRateLimiterTest {

	private static final class MovableClock extends Clock {
		private Instant now = Instant.parse("2026-12-14T00:00:00Z");

		void advance(Duration duration) {
			now = now.plus(duration);
		}

		@Override
		public Instant instant() {
			return now;
		}

		@Override
		public ZoneId getZone() {
			return ZoneOffset.UTC;
		}

		@Override
		public Clock withZone(ZoneId zone) {
			return this;
		}
	}

	private final MovableClock clock = new MovableClock();
	private final TrackRateLimiter limiter = new TrackRateLimiter(clock);

	private void acquire(String visitor, int times) {
		for (int i = 0; i < times; i++) {
			assertThat(limiter.tryAcquire(visitor)).as("%s %d번째", visitor, i + 1).isTrue();
		}
	}

	@Test
	void 같은_방문자는_분당_30건까지() {
		acquire("a", 30);

		assertThat(limiter.tryAcquire("a")).isFalse();
		assertThat(limiter.tryAcquire("b")).as("다른 방문자는 따로 셈").isTrue();
	}

	@Test
	void 다음_분이_되면_다시_0부터() {
		acquire("a", 30);
		assertThat(limiter.tryAcquire("a")).isFalse();

		clock.advance(Duration.ofMinutes(1));
		acquire("a", 30);
	}

	@Test
	void 서버_전체는_분당_600건까지() {
		for (int visitor = 0; visitor < 20; visitor++) {
			acquire("v" + visitor, 30);
		}

		assertThat(limiter.tryAcquire("new")).isFalse();
		clock.advance(Duration.ofMinutes(1));
		assertThat(limiter.tryAcquire("new")).isTrue();
	}

	@Test
	void 막힌_요청은_세지_않는다() {
		acquire("a", 30);
		for (int i = 0; i < 100; i++) {
			limiter.tryAcquire("a");
		}
		// 막힌 100건이 전체 한도에 더해졌다면 나머지 570건을 못 받음
		for (int visitor = 0; visitor < 19; visitor++) {
			acquire("v" + visitor, 30);
		}
		assertThat(limiter.tryAcquire("last")).isFalse();
	}
}
