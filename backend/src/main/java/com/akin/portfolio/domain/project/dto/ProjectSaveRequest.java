package com.akin.portfolio.domain.project.dto;

import static com.akin.portfolio.global.common.InputRules.OPTIONAL_URL_PATTERN;
import static com.akin.portfolio.global.common.InputRules.URL_MAX;
import static com.akin.portfolio.global.common.InputRules.URL_MESSAGE;
import static com.akin.portfolio.global.common.InputRules.URL_PATTERN;
import static com.akin.portfolio.global.common.InputRules.URL_SIZE_MESSAGE;
import static com.akin.portfolio.global.common.InputRules.text;
import static com.akin.portfolio.global.common.InputRules.url;

import com.akin.portfolio.domain.project.ProjectContent;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import java.util.List;

/**
 * 프로젝트 생성(POST)·전체 수정(PUT) 요청 본문 — 두 요청의 값이 같아서 하나로 쓴다 (3-9).
 * 길이 제한은 V1 테이블 컬럼과 같다. 필수는 slug·title, 나머지 글자는 비워 두면 빈 문자열로 저장한다.
 * 3-9 예시의 {@code published}는 받지 않는다 — 공개는 PATCH /visibility로만 (9-2).
 */
public record ProjectSaveRequest(
		@NotBlank(message = "slug를 입력해 주세요.")
		@Size(max = 100, message = "slug는 100자 이하로 입력해 주세요.")
		@Pattern(regexp = SLUG_PATTERN, message = "slug는 영문 소문자·숫자·하이픈만 쓸 수 있습니다. (예: my-portfolio)")
		String slug,

		@NotBlank(message = "제목을 입력해 주세요.")
		@Size(max = 100, message = "제목은 100자 이하로 입력해 주세요.")
		String title,

		@Size(max = 300, message = "요약은 300자 이하로 입력해 주세요.")
		String summary,

		@Size(max = 50, message = "기간은 50자 이하로 입력해 주세요.")
		String period,

		@Size(max = 100, message = "인원은 100자 이하로 입력해 주세요.")
		String team,

		@Size(max = 200, message = "역할은 200자 이하로 입력해 주세요.")
		String role,

		@Size(max = 20, message = "기술 태그는 20개까지 넣을 수 있습니다.")
		List<@NotBlank(message = "빈 기술 태그는 넣을 수 없습니다.")
				@Size(max = 50, message = "기술 태그는 50자 이하로 입력해 주세요.") String> stack,

		@Size(max = URL_MAX, message = URL_SIZE_MESSAGE)
		@Pattern(regexp = OPTIONAL_URL_PATTERN, message = URL_MESSAGE)
		String coverUrl,

		@Size(max = 10, message = "이미지는 10장까지 넣을 수 있습니다.")
		List<@Valid ImageRequest> images,

		@Size(max = MARKDOWN_MAX, message = MARKDOWN_MESSAGE)
		String problem,

		@Size(max = MARKDOWN_MAX, message = MARKDOWN_MESSAGE)
		String contributions,

		@Size(max = MARKDOWN_MAX, message = MARKDOWN_MESSAGE)
		String troubleshooting,

		@Size(max = MARKDOWN_MAX, message = MARKDOWN_MESSAGE)
		String results,

		@Size(max = URL_MAX, message = URL_SIZE_MESSAGE)
		@Pattern(regexp = OPTIONAL_URL_PATTERN, message = URL_MESSAGE)
		String githubUrl,

		@Size(max = URL_MAX, message = URL_SIZE_MESSAGE)
		@Pattern(regexp = OPTIONAL_URL_PATTERN, message = URL_MESSAGE)
		String demoUrl) {

	/** 영문 소문자·숫자를 하이픈 하나로 이음 (앞뒤·연속 하이픈 안 됨) */
	public static final String SLUG_PATTERN = "^[a-z0-9]+(-[a-z0-9]+)*$";
	static final int MARKDOWN_MAX = 20_000;
	static final String MARKDOWN_MESSAGE = "본문은 20,000자 이하로 입력해 주세요.";

	/** 이미지 1장 — alt는 화면 읽기 프로그램용이라 필수 (3-10 접근성) */
	public record ImageRequest(
			@NotBlank(message = "이미지 주소를 입력해 주세요.")
			@Size(max = URL_MAX, message = URL_SIZE_MESSAGE)
			@Pattern(regexp = URL_PATTERN, message = URL_MESSAGE)
			String url,

			@NotBlank(message = "이미지 설명(대체 텍스트)을 입력해 주세요.")
			@Size(max = 200, message = "이미지 설명은 200자 이하로 입력해 주세요.")
			String alt) {
	}

	/** 서비스에 넘길 값으로 바꾼다 — 빈 글자는 ""(DB NOT NULL), 빈 주소는 null */
	public ProjectContent toContent() {
		return new ProjectContent(
				slug, title.strip(),
				text(summary), text(period), text(team), text(role),
				url(coverUrl),
				text(problem), text(contributions), text(troubleshooting), text(results),
				url(githubUrl), url(demoUrl),
				stack == null ? List.of() : stack.stream().map(String::strip).toList(),
				images == null ? List.of()
						: images.stream().map(image -> new ProjectContent.Image(image.url(), image.alt().strip())).toList());
	}
}
