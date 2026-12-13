package com.akin.portfolio.domain.publish;

import com.akin.portfolio.domain.publish.dto.PublishResponse;
import com.akin.portfolio.global.config.OpenApiConfig;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/** 관리자 API — 사이트 반영 (3-9) */
@RestController
@RequestMapping("/api/admin/publish")
@Tag(name = "관리자 - 사이트 반영")
@SecurityRequirement(name = OpenApiConfig.BEARER_AUTH)
public class PublishController {

	private final PublishService publishService;

	public PublishController(PublishService publishService) {
		this.publishService = publishService;
	}

	@PostMapping
	@Operation(summary = "Vercel에 다시 빌드 요청 (1~2분 뒤 사이트 반영). 1분 안에 다시 누르면 429")
	public PublishResponse publish() {
		return publishService.publish();
	}

	@GetMapping("/latest")
	@Operation(summary = "마지막 반영 기록 (성공·실패 포함). 한 번도 없으면 204")
	public ResponseEntity<PublishResponse> latest() {
		return publishService.latest()
				.map(ResponseEntity::ok)
				.orElseGet(() -> ResponseEntity.noContent().build());
	}
}
