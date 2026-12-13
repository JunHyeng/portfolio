package com.akin.portfolio.domain.skill.dto;

import com.akin.portfolio.domain.skill.SkillContent;
import com.akin.portfolio.domain.skill.SkillLevel;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

/**
 * 기술 생성(POST)·수정(PUT) 요청 본문 (공용). 이름·수준 둘 다 필수.
 * level은 enum 대신 글자로 받아 검사한다 — 틀린 값이 level 칸의 오류 메시지로 나가게 (자격증 type과 같음).
 */
public record SkillSaveRequest(
		@NotBlank(message = "기술 이름을 입력해 주세요. (예: Spring Boot)")
		@Size(max = 50, message = "기술 이름은 50자 이하로 입력해 주세요.")
		String name,

		@NotNull(message = "수준을 골라 주세요.")
		@Pattern(regexp = "WORK|PROJECT|LEARNING",
				message = "수준은 WORK(실무) · PROJECT(프로젝트) · LEARNING(학습 중)만 쓸 수 있습니다.")
		String level) {

	public SkillContent toContent() {
		return new SkillContent(name.strip(), SkillLevel.valueOf(level));
	}
}
