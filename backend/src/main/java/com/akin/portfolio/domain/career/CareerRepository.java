package com.akin.portfolio.domain.career;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

public interface CareerRepository extends JpaRepository<Career, Long> {

	/** 관리자 목록·공개 데이터(T10-4) — 순서대로 */
	List<Career> findAllByOrderBySortOrderAsc();

	/** 새 경력을 맨 뒤에 붙이려고 (없으면 0) */
	@Query("SELECT COALESCE(MAX(c.sortOrder), 0) FROM Career c")
	int findMaxSortOrder();
}
