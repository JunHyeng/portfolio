package com.akin.portfolio.domain.track;

import java.time.Clock;
import java.util.HashMap;
import java.util.Map;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;

/**
 * 방문 기록 속도 제한 (3-9) — 같은 방문자(해시) 분당 30건, 서버 전체 분당 600건.
 * 시계의 "분" 칸마다 새로 센다(칸이 바뀌면 모두 0). 서버 메모리에만 둔다(로그인 잠금과 같은 방식, 재시작하면 초기화).
 * 전체 한도를 먼저 보므로 한 분 동안 기억하는 방문자는 600명을 넘지 않는다.
 */
@Component
public class TrackRateLimiter {

	static final int PER_VISITOR_PER_MINUTE = 30;
	static final int TOTAL_PER_MINUTE = 600;

	private final Clock clock;
	private final Map<String, Integer> perVisitor = new HashMap<>();
	private long currentMinute = Long.MIN_VALUE;
	private int total;

	@Autowired
	public TrackRateLimiter() {
		this(Clock.systemUTC());
	}

	/** 테스트에서 시각을 움직일 때 */
	TrackRateLimiter(Clock clock) {
		this.clock = clock;
	}

	/** 한도 안이면 1건 세고 true, 넘으면 세지 않고 false */
	public synchronized boolean tryAcquire(String visitorHash) {
		long minute = Math.floorDiv(clock.millis(), 60_000L);
		if (minute != currentMinute) {
			currentMinute = minute;
			total = 0;
			perVisitor.clear();
		}
		if (total >= TOTAL_PER_MINUTE) {
			return false;
		}
		int count = perVisitor.getOrDefault(visitorHash, 0);
		if (count >= PER_VISITOR_PER_MINUTE) {
			return false;
		}
		perVisitor.put(visitorHash, count + 1);
		total++;
		return true;
	}

	/** 센 값을 모두 지운다 — 테스트끼리 서로 영향을 주지 않게 (운영 코드에서는 쓰지 않음) */
	public synchronized void reset() {
		currentMinute = Long.MIN_VALUE;
		total = 0;
		perVisitor.clear();
	}
}
