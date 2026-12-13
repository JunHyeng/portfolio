package com.akin.portfolio.domain.publish.dto;

import com.akin.portfolio.domain.publish.PublishLog;
import com.akin.portfolio.domain.publish.PublishStatus;
import java.time.LocalDateTime;

/**
 * 사이트 반영 기록 1건 — {@code { "status": "REQUESTED", "requestedAt": "2026-12-13T19:00:00" }}.
 * POST /api/admin/publish(방금 요청)와 GET /api/admin/publish/latest(마지막 기록)가 같이 쓴다.
 */
public record PublishResponse(PublishStatus status, LocalDateTime requestedAt) {

	public static PublishResponse from(PublishLog log) {
		return new PublishResponse(log.getStatus(), log.getRequestedAt());
	}
}
