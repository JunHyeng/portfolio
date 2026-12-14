package com.akin.portfolio.domain.stats;

import java.time.LocalDateTime;

/** 집계 한 줄: ref 하나의 방문 · 조회 · 기간 안 처음·마지막 조회 시각 */
public record RefRow(String tag, Long visits, Long views, LocalDateTime firstViewedAt,
		LocalDateTime lastViewedAt) {
}
