package com.akin.portfolio.domain.auth.dto;

/** 토큰 확인 — {@code { "username": "admin" }} (3-9 GET /api/auth/me) */
public record MeResponse(String username) {
}
