package com.akin.portfolio.domain.stats;

/** 집계 한 줄: ref 하나 안에서 본 페이지와 조회 수 */
public record RefPageRow(String tag, String path, Long views) {
}
