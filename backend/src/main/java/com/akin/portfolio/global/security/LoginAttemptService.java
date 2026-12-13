package com.akin.portfolio.global.security;

import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;

/**
 * 로그인 시도 제한 (1-8 "5회 실패 시 잠시 잠금").
 * 관리자 계정이 1개뿐이라 서버 전체에서 연속 실패를 센다 — 주소(IP)를 바꿔 가며 비밀번호를 맞혀 보는 것도 막는다.
 * 5번 연속 실패하면 5분 동안 맞는 비밀번호도 받지 않고, 성공하면 다시 0부터. 서버 메모리에만 둔다(재시작하면 초기화).
 */
@Component
public class LoginAttemptService {

	static final int MAX_FAILURES = 5;
	static final Duration LOCK_DURATION = Duration.ofMinutes(5);

	private final Clock clock;
	private int failures;
	private Instant lockedUntil = Instant.MIN;

	@Autowired
	public LoginAttemptService() {
		this(Clock.systemUTC());
	}

	/** 테스트에서 시각을 움직일 때 */
	LoginAttemptService(Clock clock) {
		this.clock = clock;
	}

	/** 잠겨 있으면 남은 시간, 아니면 Duration.ZERO */
	public synchronized Duration remainingLock() {
		Instant now = Instant.now(clock);
		return now.isBefore(lockedUntil) ? Duration.between(now, lockedUntil) : Duration.ZERO;
	}

	/** 잠기기 전까지 남은 시도 횟수 */
	public synchronized int remainingAttempts() {
		return MAX_FAILURES - failures;
	}

	public synchronized void recordFailure() {
		failures++;
		if (failures >= MAX_FAILURES) {
			lockedUntil = Instant.now(clock).plus(LOCK_DURATION);
			failures = 0;
		}
	}

	public synchronized void recordSuccess() {
		failures = 0;
	}

	/** 실패 횟수와 잠금을 모두 지운다 — 테스트끼리 서로 영향을 주지 않게 (운영 코드에서는 쓰지 않음) */
	public synchronized void reset() {
		failures = 0;
		lockedUntil = Instant.MIN;
	}
}
