package com.akin.portfolio.global.security;

import static org.assertj.core.api.Assertions.assertThat;

import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.time.ZoneId;
import java.time.ZoneOffset;
import org.junit.jupiter.api.Test;

/** 로그인 시도 제한 — 시계를 직접 움직여 확인 (DB·스프링 없이) */
class LoginAttemptServiceTest {

	/** 테스트에서 시간을 앞으로 보낼 수 있는 시계 */
	private static final class MovableClock extends Clock {
		private Instant now = Instant.parse("2026-12-13T00:00:00Z");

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
	private final LoginAttemptService service = new LoginAttemptService(clock);

	private void fail(int times) {
		for (int i = 0; i < times; i++) {
			service.recordFailure();
		}
	}

	@Test
	void 네_번_실패까지는_잠기지_않고_남은_횟수가_줄어든다() {
		assertThat(service.remainingAttempts()).isEqualTo(5);

		fail(4);

		assertThat(service.remainingLock()).isZero();
		assertThat(service.remainingAttempts()).isEqualTo(1);
	}

	@Test
	void 다섯_번째_실패에서_5분_잠긴다() {
		fail(5);

		assertThat(service.remainingLock()).isEqualTo(Duration.ofMinutes(5));
		clock.advance(Duration.ofMinutes(4).plusSeconds(59));
		assertThat(service.remainingLock()).isEqualTo(Duration.ofSeconds(1));
	}

	@Test
	void 잠금은_5분이_지나면_풀리고_다시_5번_기회() {
		fail(5);
		clock.advance(Duration.ofMinutes(5));

		assertThat(service.remainingLock()).isZero();
		assertThat(service.remainingAttempts()).isEqualTo(5);
	}

	@Test
	void 성공하면_실패_횟수가_0으로() {
		fail(4);
		service.recordSuccess();
		fail(4);

		assertThat(service.remainingLock()).isZero();
	}

	@Test
	void reset은_잠금까지_지운다() {
		fail(5);
		service.reset();

		assertThat(service.remainingLock()).isZero();
		assertThat(service.remainingAttempts()).isEqualTo(5);
	}
}
