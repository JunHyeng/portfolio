package com.akin.portfolio.domain.project;

import java.util.Collection;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

public interface ProjectRepository extends JpaRepository<Project, Long> {

	/** 관리자 목록 — 비공개 포함, 순서대로 */
	List<Project> findAllByOrderBySortOrderAsc();

	/** 사이트 공개 데이터(T10-4) — 공개만, 순서대로 */
	List<Project> findAllByPublishedTrueOrderBySortOrderAsc();

	/** 방문 통계(TA-3) — 조회된 slug들의 프로젝트 제목을 한 번에 */
	List<Project> findBySlugIn(Collection<String> slugs);

	/** 새로 만들 때 slug 중복 검사 */
	boolean existsBySlug(String slug);

	/** 고칠 때 slug 중복 검사 — 자기 자신은 빼고 */
	boolean existsBySlugAndIdNot(String slug, Long id);

	/** 새 프로젝트를 맨 뒤에 붙이려고 지금 가장 큰 순서 값을 본다 (없으면 0) */
	@Query("SELECT COALESCE(MAX(p.sortOrder), 0) FROM Project p")
	int findMaxSortOrder();
}
