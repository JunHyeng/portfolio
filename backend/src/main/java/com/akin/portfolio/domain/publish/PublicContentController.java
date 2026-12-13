package com.akin.portfolio.domain.publish;

import com.akin.portfolio.domain.publish.dto.PublicContentResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

/** 공개 API — 로그인 없이 부른다 (SecurityConfig의 /api/public/**). Vercel 빌드 스크립트가 호출 (T15-3) */
@RestController
@Tag(name = "공개")
public class PublicContentController {

	private final PublicContentService publicContentService;

	public PublicContentController(PublicContentService publicContentService) {
		this.publicContentService = publicContentService;
	}

	@GetMapping("/api/public/content")
	@Operation(summary = "사이트 전체 공개 데이터 (= 프론트 content.json)")
	public PublicContentResponse getContent() {
		return publicContentService.getContent();
	}
}
