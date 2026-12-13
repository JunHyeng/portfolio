package com.akin.portfolio.domain.link.dto;

import static com.akin.portfolio.global.common.InputRules.URL_MAX;
import static com.akin.portfolio.global.common.InputRules.URL_MESSAGE;
import static com.akin.portfolio.global.common.InputRules.URL_PATTERN;
import static com.akin.portfolio.global.common.InputRules.URL_SIZE_MESSAGE;

import com.akin.portfolio.domain.link.LinkContent;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

/**
 * 링크 생성(POST)·수정(PUT) 요청 본문 (공용). 라벨·주소 둘 다 필수.
 * 주소는 http(s)만 — 사이트에 그대로 링크로 나가므로 javascript: 같은 주소를 막는다 (3-10).
 */
public record LinkSaveRequest(
		@NotBlank(message = "링크 이름을 입력해 주세요. (예: GitHub)")
		@Size(max = 50, message = "링크 이름은 50자 이하로 입력해 주세요.")
		String label,

		@NotBlank(message = "주소를 입력해 주세요.")
		@Size(max = URL_MAX, message = URL_SIZE_MESSAGE)
		@Pattern(regexp = URL_PATTERN, message = URL_MESSAGE)
		String url) {

	public LinkContent toContent() {
		return new LinkContent(label.strip(), url.strip());
	}
}
