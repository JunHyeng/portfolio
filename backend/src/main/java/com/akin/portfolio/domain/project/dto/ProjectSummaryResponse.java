package com.akin.portfolio.domain.project.dto;

import com.akin.portfolio.domain.project.Project;
import java.time.LocalDateTime;
import java.util.List;

/**
 * 관리자 프로젝트 목록 한 줄 (표: 커버 썸네일·제목·기술 태그·공개 여부·순서·마지막 수정).
 * 기술 태그를 읽으므로 서비스의 트랜잭션 안에서 만든다 (태그는 default_batch_fetch_size로 한 번에 읽힘).
 * 이미지 목록은 안 읽는다.
 */
public record ProjectSummaryResponse(
		Long id,
		String slug,
		String title,
		String period,
		String coverUrl,
		List<String> stack,
		boolean published,
		int sortOrder,
		LocalDateTime updatedAt) {

	public static ProjectSummaryResponse from(Project project) {
		return new ProjectSummaryResponse(
				project.getId(),
				project.getSlug(),
				project.getTitle(),
				project.getPeriod(),
				project.getCoverUrl(),
				List.copyOf(project.getStack()),
				project.isPublished(),
				project.getSortOrder(),
				project.getUpdatedAt());
	}
}
