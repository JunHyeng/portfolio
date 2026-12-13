package com.akin.portfolio.domain.skill.dto;

import com.akin.portfolio.domain.skill.Skill;
import com.akin.portfolio.domain.skill.SkillLevel;
import java.time.LocalDateTime;

/** 관리자 기술 한 줄 (level은 "WORK" / "PROJECT" / "LEARNING") */
public record SkillResponse(Long id, String name, SkillLevel level, int sortOrder, LocalDateTime updatedAt) {

	public static SkillResponse from(Skill skill) {
		return new SkillResponse(skill.getId(), skill.getName(), skill.getLevel(), skill.getSortOrder(),
				skill.getUpdatedAt());
	}
}
