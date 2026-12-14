package com.akin.portfolio.domain.track;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.event.EventListener;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

/**
 * 방문 기록 정리 (3-5 "보관 기간") — 1년 지난 page_view 행과 지난 날짜 salt를 지운다.
 * - 매일 새벽 4시(한국 시각)
 * - 서버가 켜질 때도 한 번: 무료 서버는 쓰지 않으면 잠들어 새벽 작업을 건너뛸 수 있어서 (깨어날 때 = 켜질 때)
 * 실패해도 서버를 멈추지 않고 로그만 남긴다 — 다음 번에 다시 지움
 */
@Component
public class PageViewCleanupJob {

	private static final Logger log = LoggerFactory.getLogger(PageViewCleanupJob.class);

	private final TrackService trackService;

	public PageViewCleanupJob(TrackService trackService) {
		this.trackService = trackService;
	}

	@Scheduled(cron = "0 0 4 * * *", zone = "Asia/Seoul")
	public void daily() {
		run();
	}

	@EventListener(ApplicationReadyEvent.class)
	public void onStartup() {
		run();
	}

	private void run() {
		try {
			trackService.deleteExpired();
		} catch (RuntimeException e) {
			log.warn("방문 기록 정리 실패 — 다음 정리 때 다시 시도", e);
		}
	}
}
