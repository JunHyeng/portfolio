package com.akin.portfolio.domain.link;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

public interface LinkRepository extends JpaRepository<Link, Long> {

	/** 관리자 목록·공개 데이터(T10-4) — 순서대로 */
	List<Link> findAllByOrderBySortOrderAsc();

	/** 새 링크를 맨 뒤에 붙이려고 (없으면 0) */
	@Query("SELECT COALESCE(MAX(l.sortOrder), 0) FROM Link l")
	int findMaxSortOrder();
}
