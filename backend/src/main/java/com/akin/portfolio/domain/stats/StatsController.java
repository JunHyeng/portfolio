package com.akin.portfolio.domain.stats;

import com.akin.portfolio.domain.stats.dto.StatsResponse;
import com.akin.portfolio.global.config.OpenApiConfig;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

/** 관리자 API — 방문 통계 (3-9, TA-3). 로그인 필요 */
@RestController
@Tag(name = "관리자 - 방문 통계")
@SecurityRequirement(name = OpenApiConfig.BEARER_AUTH)
public class StatsController {

	private final StatsService statsService;

	public StatsController(StatsService statsService) {
		this.statsService = statsService;
	}

	/** 날짜 형식 검사는 서비스에서 — 틀리면 공통 INVALID_INPUT이 아니라 INVALID_RANGE로 알려 주려고 글자로 받는다 */
	@GetMapping("/api/admin/stats")
	@Operation(summary = "방문 통계 (from·to: YYYY-MM-DD, 둘 다 포함. 없으면 오늘까지 30일, 366일까지)")
	public StatsResponse getStats(@RequestParam(required = false) String from,
			@RequestParam(required = false) String to) {
		return statsService.getStats(from, to);
	}
}
