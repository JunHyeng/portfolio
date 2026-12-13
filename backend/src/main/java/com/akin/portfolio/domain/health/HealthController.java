package com.akin.portfolio.domain.health;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.CacheControl;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 서버 상태 (3-9) — 로그인 없이. 관리자 화면이 들어오자마자 불러서 잠든 무료 서버(Render)를 깨우고,
 * 응답 시간을 "서버 켜짐 · 응답 0.2초"로 보여 준다 (ServerWakeBanner, T12-2).
 * DB는 보지 않는다 — 서버가 요청을 받을 수 있는지만 (가볍고 빠르게).
 */
@RestController
@Tag(name = "공개")
public class HealthController {

	/** {@code { "status": "UP" }} */
	public record HealthResponse(String status) {
	}

	@GetMapping("/api/health")
	@Operation(summary = "서버 상태 (깨우기용)")
	public ResponseEntity<HealthResponse> health() {
		// 브라우저·중간 서버가 저장해 두면 서버가 자는데도 켜진 것처럼 보이므로 저장 금지
		return ResponseEntity.ok().cacheControl(CacheControl.noStore()).body(new HealthResponse("UP"));
	}
}
