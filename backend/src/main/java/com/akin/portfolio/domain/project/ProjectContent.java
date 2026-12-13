package com.akin.portfolio.domain.project;

import java.util.List;

/**
 * 프로젝트를 만들거나 통째로 고칠 때(PUT) 넣는 값 묶음.
 * 인자가 많은 생성자 대신 이 record 하나로 받아서, 이름 없이 순서만으로 값을 넘기는 실수를 줄인다.
 * 입력 검증(길이·slug 형식·URL)은 요청 DTO(T9-3)에서 한다.
 *
 * @param stack  기술 태그 (넣은 순서대로 표시)
 * @param images 이미지 (넣은 순서대로, 첫 장 = 메인 휠 카드)
 */
public record ProjectContent(
		String slug,
		String title,
		String summary,
		String period,
		String team,
		String role,
		String coverUrl,
		String problem,
		String contributions,
		String troubleshooting,
		String results,
		String githubUrl,
		String demoUrl,
		List<String> stack,
		List<Image> images) {

	public ProjectContent {
		stack = stack == null ? List.of() : List.copyOf(stack);
		images = images == null ? List.of() : List.copyOf(images);
	}

	/** 이미지 1장 (주소 + 대체 텍스트) */
	public record Image(String url, String alt) {
	}
}
