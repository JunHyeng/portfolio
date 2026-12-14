package com.akin.portfolio.domain.stats;

/** 집계 한 줄: ref 하나의 방문 · 조회 */
public record RefRow(String tag, Long visits, Long views) {
}
