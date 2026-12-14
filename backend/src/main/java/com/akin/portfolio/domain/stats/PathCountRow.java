package com.akin.portfolio.domain.stats;

/** 집계 한 줄: 페이지 경로 하나와 조회 수 */
public record PathCountRow(String path, Long views) {
}
