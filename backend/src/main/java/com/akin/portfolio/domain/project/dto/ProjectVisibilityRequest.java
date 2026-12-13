package com.akin.portfolio.domain.project.dto;

import jakarta.validation.constraints.NotNull;

/** 공개/비공개 요청 — {@code { "published": true }} */
public record ProjectVisibilityRequest(
		@NotNull(message = "공개 여부(published)를 보내 주세요.")
		Boolean published) {
}
