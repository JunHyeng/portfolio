package com.akin.portfolio.domain.stats;

/** 집계 한 줄: 글자 키 하나와 개수 — 프로젝트 slug·유입 도메인 (유입 도메인은 NULL = 직접 입력) */
public record KeyCountRow(String key, Long count) {
}
