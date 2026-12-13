package com.akin.portfolio.domain.publish;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import com.akin.portfolio.domain.publish.dto.PublishResponse;
import com.akin.portfolio.global.config.JpaAuditingConfig;
import com.akin.portfolio.global.error.BusinessException;
import com.akin.portfolio.global.error.ErrorCode;
import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.time.LocalDateTime;
import java.time.ZoneId;
import org.assertj.core.api.ThrowableAssert.ThrowingCallable;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.data.jpa.test.autoconfigure.DataJpaTest;
import org.springframework.boot.jdbc.test.autoconfigure.AutoConfigureTestDatabase;
import org.springframework.context.annotation.Import;

/** T11-3 — PublishService. 진짜 DB(publish_log) + 가짜 Deploy Hook + 움직이는 시계, 테스트마다 되돌린다 */
@DataJpaTest
@AutoConfigureTestDatabase(replace = AutoConfigureTestDatabase.Replace.NONE)
@Import(JpaAuditingConfig.class)
class PublishServiceTest {

	private static final ZoneId ZONE = ZoneId.of("Asia/Seoul");

	/** 테스트에서 시간을 앞으로 보낼 수 있는 시계 */
	private static final class MovableClock extends Clock {
		private Instant now = Instant.parse("2026-12-13T10:00:00Z");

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

	/** 부른 횟수를 세고, 필요하면 실패하는 가짜 훅 */
	private static final class FakeHook implements DeployHook {
		int calls;
		boolean fail;

		@Override
		public void trigger() {
			calls++;
			if (fail) {
				throw new IllegalStateException("vercel down");
			}
		}
	}

	@Autowired
	private PublishLogRepository repository;

	private final MovableClock clock = new MovableClock();
	private final FakeHook hook = new FakeHook();
	private PublishService service;

	@BeforeEach
	void setUp() {
		service = new PublishService(repository, hook, clock);
	}

	private static void assertError(ThrowingCallable call, ErrorCode code) {
		assertThatThrownBy(call).isInstanceOf(BusinessException.class)
				.extracting(e -> ((BusinessException) e).getErrorCode()).isEqualTo(code);
	}

	@Test
	void 처음엔_기록이_없다() {
		assertThat(service.latest()).isEmpty();
	}

	@Test
	void 반영하면_훅을_부르고_REQUESTED로_기록() {
		PublishResponse response = service.publish();

		assertThat(hook.calls).isEqualTo(1);
		assertThat(response.status()).isEqualTo(PublishStatus.REQUESTED);
		assertThat(response.requestedAt()).isEqualTo(LocalDateTime.of(2026, 12, 13, 19, 0));
		assertThat(service.latest()).contains(response);
		assertThat(repository.count()).isEqualTo(1);
	}

	@Test
	void 일분_안에_다시_누르면_429_남은_초_안내_훅은_안_부름() {
		service.publish();
		clock.advance(Duration.ofSeconds(45));

		assertThatThrownBy(service::publish).isInstanceOf(BusinessException.class)
				.hasMessage("방금 반영을 요청했습니다. 15초 뒤에 다시 눌러 주세요.")
				.extracting(e -> ((BusinessException) e).getErrorCode()).isEqualTo(ErrorCode.PUBLISH_TOO_SOON);
		assertThat(hook.calls).isEqualTo(1);
		assertThat(repository.count()).isEqualTo(1);
	}

	@Test
	void 딱_일분이_지나면_다시_된다() {
		service.publish();
		clock.advance(Duration.ofMinutes(1));

		assertThat(service.publish().status()).isEqualTo(PublishStatus.REQUESTED);
		assertThat(hook.calls).isEqualTo(2);
	}

	@Test
	void 훅이_실패하면_502_FAILED로_기록() {
		hook.fail = true;

		assertError(service::publish, ErrorCode.PUBLISH_FAILED);
		assertThat(service.latest()).get().extracting(PublishResponse::status).isEqualTo(PublishStatus.FAILED);
	}

	@Test
	void 실패는_일분_제한에_세지_않아_바로_다시_누를_수_있다() {
		hook.fail = true;
		assertError(service::publish, ErrorCode.PUBLISH_FAILED);

		hook.fail = false;
		clock.advance(Duration.ofSeconds(5));
		assertThat(service.publish().status()).isEqualTo(PublishStatus.REQUESTED);
		assertThat(repository.count()).isEqualTo(2);
	}

	@Test
	void 성공_뒤_실패가_있으면_마지막_기록은_실패_제한은_성공_기준() {
		service.publish();
		clock.advance(Duration.ofMinutes(2));
		hook.fail = true;
		assertError(service::publish, ErrorCode.PUBLISH_FAILED);

		assertThat(service.latest()).get().extracting(PublishResponse::status).isEqualTo(PublishStatus.FAILED);
		hook.fail = false;
		assertThat(service.publish().status()).isEqualTo(PublishStatus.REQUESTED); // 성공한 지 2분 → 통과
	}
}
