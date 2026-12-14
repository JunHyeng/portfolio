package com.akin.portfolio;

import java.time.ZoneId;
import java.util.TimeZone;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
public class PortfolioApplication {

	/**
	 * 서버 시간대 — 한국 시각 (9-2, 2026-12-14 TA-3).
	 * 운영 서버(Render)는 UTC라 그대로 두면 관리자 화면 시각이 9시간 어긋나고 방문 통계의 "하루"가 한국 오전 9시에 바뀐다.
	 * 저장하는 시각(LocalDateTime)·방문 기록의 "그날"·통계 날짜가 모두 이 시간대를 따른다.
	 */
	public static final ZoneId ZONE = ZoneId.of("Asia/Seoul");

	public static void main(String[] args) {
		useServerTimeZone();
		SpringApplication.run(PortfolioApplication.class, args);
	}

	/** JVM 기본 시간대를 ZONE으로 — 스프링이 켜지기 전에 (테스트는 build.gradle의 user.timezone) */
	static void useServerTimeZone() {
		TimeZone.setDefault(TimeZone.getTimeZone(ZONE));
	}

}
