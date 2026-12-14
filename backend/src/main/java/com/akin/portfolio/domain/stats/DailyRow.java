package com.akin.portfolio.domain.stats;

import java.time.LocalDate;

/** 집계 한 줄(날짜 하나): 방문(entry 행) · 조회(전체 행) · 그날의 서로 다른 해시 — PageViewStatsRepository의 SELECT new */
public record DailyRow(LocalDate date, Long visits, Long views, Long visitors) {
}
