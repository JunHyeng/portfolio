package com.akin.portfolio.domain.project.dto;

import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import java.util.List;

/**
 * 순서 변경 요청 — {@code { "ids": [3, 1, 2] }} (드래그 결과 순서대로 전체 id).
 * 전체 프로젝트와 같은지는 서비스가 검사한다 (다르면 400).
 */
public record ProjectOrderRequest(
		@NotEmpty(message = "순서대로 정렬한 프로젝트 id 목록(ids)을 보내 주세요.")
		List<@NotNull(message = "id가 비어 있습니다.") Long> ids) {
}
