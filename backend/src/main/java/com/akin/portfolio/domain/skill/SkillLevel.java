package com.akin.portfolio.domain.skill;

/** 기술 수준 3단계 (1-8) — DB에는 이름 그대로(문자열) 저장, V1의 CHECK와 같은 값 */
public enum SkillLevel {
	/** 실무에서 씀 */
	WORK,
	/** 프로젝트에서 씀 */
	PROJECT,
	/** 학습 중 */
	LEARNING
}
