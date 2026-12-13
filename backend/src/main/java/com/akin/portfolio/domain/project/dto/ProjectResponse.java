package com.akin.portfolio.domain.project.dto;

import com.akin.portfolio.domain.project.Project;
import com.akin.portfolio.domain.project.ProjectImage;
import java.time.LocalDateTime;
import java.util.List;

/**
 * 관리자 프로젝트 상세 (수정 폼에 채울 값 전부).
 * 태그·이미지를 읽으므로 서비스의 트랜잭션 안에서 만들어야 한다 (open-in-view: false).
 */
public record ProjectResponse(
		Long id,
		String slug,
		String title,
		String summary,
		String period,
		String team,
		String role,
		List<String> stack,
		String coverUrl,
		List<ImageResponse> images,
		String problem,
		String contributions,
		String troubleshooting,
		String results,
		String githubUrl,
		String demoUrl,
		boolean published,
		int sortOrder,
		LocalDateTime createdAt,
		LocalDateTime updatedAt) {

	/** 이미지 1장 — 화면 순서대로 (첫 장 = 메인 휠 카드) */
	public record ImageResponse(String url, String alt) {

		static ImageResponse from(ProjectImage image) {
			return new ImageResponse(image.getUrl(), image.getAlt());
		}
	}

	public static ProjectResponse from(Project project) {
		return new ProjectResponse(
				project.getId(),
				project.getSlug(),
				project.getTitle(),
				project.getSummary(),
				project.getPeriod(),
				project.getTeam(),
				project.getRole(),
				List.copyOf(project.getStack()),
				project.getCoverUrl(),
				project.getImages().stream().map(ImageResponse::from).toList(),
				project.getProblem(),
				project.getContributions(),
				project.getTroubleshooting(),
				project.getResults(),
				project.getGithubUrl(),
				project.getDemoUrl(),
				project.isPublished(),
				project.getSortOrder(),
				project.getCreatedAt(),
				project.getUpdatedAt());
	}
}
