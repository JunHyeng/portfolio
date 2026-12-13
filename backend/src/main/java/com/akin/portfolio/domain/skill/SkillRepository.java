package com.akin.portfolio.domain.skill;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

public interface SkillRepository extends JpaRepository<Skill, Long> {

	/** 관리자 목록·공개 데이터(T10-4) — 순서대로 (수준 섞여 있음, 화면이 수준별로 나눔) */
	List<Skill> findAllByOrderBySortOrderAsc();

	/** 새 기술을 맨 뒤에 붙이려고 (없으면 0) */
	@Query("SELECT COALESCE(MAX(s.sortOrder), 0) FROM Skill s")
	int findMaxSortOrder();
}
