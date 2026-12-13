package com.akin.portfolio.domain.skill;

/** 기술을 만들거나 고칠 때 넣는 값 묶음 (검증은 SkillSaveRequest) */
public record SkillContent(String name, SkillLevel level) {
}
