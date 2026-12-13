package com.akin.portfolio.domain.profile;

/**
 * 프로필을 고칠 때 넣는 값 묶음 (글자 칸 8개를 순서만으로 넘기는 실수를 막으려고 — ProjectContent와 같은 방식).
 * 입력 검증은 요청 DTO(ProfileUpdateRequest)에서 한다.
 */
public record ProfileContent(
		String nameKo,
		String nameEn,
		String title,
		String tagline,
		String summary,
		String email,
		String photoUrl,
		String resumeUrl) {
}
