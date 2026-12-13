package com.akin.portfolio.domain.profile.dto;

import com.akin.portfolio.domain.profile.Profile;
import java.time.LocalDateTime;

/** 관리자 프로필 (수정 폼에 채울 값 + 마지막 수정 시각) */
public record ProfileResponse(
		String nameKo,
		String nameEn,
		String title,
		String tagline,
		String summary,
		String email,
		String photoUrl,
		String resumeUrl,
		LocalDateTime updatedAt) {

	public static ProfileResponse from(Profile profile) {
		return new ProfileResponse(
				profile.getNameKo(),
				profile.getNameEn(),
				profile.getTitle(),
				profile.getTagline(),
				profile.getSummary(),
				profile.getEmail(),
				profile.getPhotoUrl(),
				profile.getResumeUrl(),
				profile.getUpdatedAt());
	}
}
