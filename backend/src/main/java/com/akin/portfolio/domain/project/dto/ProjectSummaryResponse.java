package com.akin.portfolio.domain.project.dto;

import com.akin.portfolio.domain.project.Project;
import java.time.LocalDateTime;

/** 관리자 프로젝트 목록 한 줄 (표: 제목·공개 여부·순서·마지막 수정) — 태그·이미지는 안 읽는다 */
public record ProjectSummaryResponse(
		Long id,
		String slug,
		String title,
		String period,
		boolean published,
		int sortOrder,
		LocalDateTime updatedAt) {

	public static ProjectSummaryResponse from(Project project) {
		return new ProjectSummaryResponse(
				project.getId(),
				project.getSlug(),
				project.getTitle(),
				project.getPeriod(),
				project.isPublished(),
				project.getSortOrder(),
				project.getUpdatedAt());
	}
}
