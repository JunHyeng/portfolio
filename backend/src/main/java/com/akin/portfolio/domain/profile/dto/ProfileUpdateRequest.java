package com.akin.portfolio.domain.profile.dto;

import static com.akin.portfolio.global.common.InputRules.OPTIONAL_URL_PATTERN;
import static com.akin.portfolio.global.common.InputRules.URL_MAX;
import static com.akin.portfolio.global.common.InputRules.URL_MESSAGE;
import static com.akin.portfolio.global.common.InputRules.URL_SIZE_MESSAGE;
import static com.akin.portfolio.global.common.InputRules.text;
import static com.akin.portfolio.global.common.InputRules.url;

import com.akin.portfolio.domain.profile.ProfileContent;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

/**
 * 프로필 수정(PUT /api/admin/profile) 요청 본문. 길이 제한은 V1 테이블 컬럼과 같다.
 * 필수: 이름(한·영)·직함·이메일. 문구·소개는 비우면 "", 사진·이력서 주소는 비우면 null.
 * 사진·이력서 파일 업로드는 T11-2 — 여기엔 업로드로 받은 주소를 넣는다.
 */
public record ProfileUpdateRequest(
		@NotBlank(message = "한글 이름을 입력해 주세요.")
		@Size(max = 50, message = "한글 이름은 50자 이하로 입력해 주세요.")
		String nameKo,

		@NotBlank(message = "영문 이름을 입력해 주세요.")
		@Size(max = 100, message = "영문 이름은 100자 이하로 입력해 주세요.")
		String nameEn,

		@NotBlank(message = "직함을 입력해 주세요. (예: Backend Developer)")
		@Size(max = 100, message = "직함은 100자 이하로 입력해 주세요.")
		String title,

		@Size(max = 200, message = "한 줄 문구는 200자 이하로 입력해 주세요.")
		String tagline,

		@Size(max = 2_000, message = "소개 문단은 2,000자 이하로 입력해 주세요.")
		String summary,

		@NotBlank(message = "이메일을 입력해 주세요.")
		@Size(max = 255, message = "이메일은 255자 이하로 입력해 주세요.")
		@Email(regexp = "^[^@\\s]+@[^@\\s]+\\.[^@\\s]+$", message = "이메일 형식을 확인해 주세요. (예: name@example.com)")
		String email,

		@Size(max = URL_MAX, message = URL_SIZE_MESSAGE)
		@Pattern(regexp = OPTIONAL_URL_PATTERN, message = URL_MESSAGE)
		String photoUrl,

		@Size(max = URL_MAX, message = URL_SIZE_MESSAGE)
		@Pattern(regexp = OPTIONAL_URL_PATTERN, message = URL_MESSAGE)
		String resumeUrl) {

	/** 서비스에 넘길 값 — 앞뒤 공백 정리, 빈 글자는 "", 빈 주소는 null */
	public ProfileContent toContent() {
		return new ProfileContent(
				nameKo.strip(), nameEn.strip(), title.strip(),
				text(tagline), text(summary),
				email.strip(),
				url(photoUrl), url(resumeUrl));
	}
}
