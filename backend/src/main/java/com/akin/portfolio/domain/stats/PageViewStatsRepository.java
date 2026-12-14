package com.akin.portfolio.domain.stats;

import com.akin.portfolio.domain.track.PageView;
import java.time.LocalDateTime;
import java.util.List;
import org.springframework.data.domain.Limit;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.Repository;
import org.springframework.data.repository.query.Param;

/**
 * 방문 통계 집계 (TA-3) — page_view를 읽기만 한다. 기간은 모두 {@code start 이상 ~ end 미만}(날짜 0시 기준).
 * 행을 하나씩 가져와 자바에서 세지 않고 DB가 GROUP BY로 센 결과만 받는다.
 * 쿼리 7개(날짜·프로젝트·유입·기기·페이지·ref·ref 페이지). 기간 조건은 인덱스 (viewed_at) 사용, 프로젝트·ref는 (project_slug, viewed_at)·(ref_tag, viewed_at)도 쓸 수 있음.
 */
public interface PageViewStatsRepository extends Repository<PageView, Long> {

	/** 날짜별 방문·조회·순방문자. 기록이 없는 날은 결과에 없음(서비스가 0으로 채움) */
	@Query("""
			SELECT new com.akin.portfolio.domain.stats.DailyRow(
			    CAST(p.viewedAt AS LocalDate),
			    SUM(CASE WHEN p.entry = TRUE THEN 1 ELSE 0 END),
			    COUNT(p),
			    COUNT(DISTINCT p.visitorHash))
			FROM PageView p
			WHERE p.viewedAt >= :start AND p.viewedAt < :end
			GROUP BY CAST(p.viewedAt AS LocalDate)
			""")
	List<DailyRow> countDaily(@Param("start") LocalDateTime start, @Param("end") LocalDateTime end);

	/** 프로젝트 상세 조회 수 — 많은 순, 같으면 slug 순 */
	@Query("""
			SELECT new com.akin.portfolio.domain.stats.KeyCountRow(p.projectSlug, COUNT(p))
			FROM PageView p
			WHERE p.viewedAt >= :start AND p.viewedAt < :end AND p.projectSlug IS NOT NULL
			GROUP BY p.projectSlug
			ORDER BY COUNT(p) DESC, p.projectSlug
			""")
	List<KeyCountRow> countProjects(@Param("start") LocalDateTime start, @Param("end") LocalDateTime end);

	/** 유입 도메인별 방문(entry) 수 — 많은 순, NULL(직접 입력)도 한 줄. limit개까지 */
	@Query("""
			SELECT new com.akin.portfolio.domain.stats.KeyCountRow(p.referrerHost, COUNT(p))
			FROM PageView p
			WHERE p.viewedAt >= :start AND p.viewedAt < :end AND p.entry = TRUE
			GROUP BY p.referrerHost
			ORDER BY COUNT(p) DESC, p.referrerHost NULLS LAST
			""")
	List<KeyCountRow> countReferrers(@Param("start") LocalDateTime start, @Param("end") LocalDateTime end,
			Limit limit);

	/** 기기별 조회 수 */
	@Query("""
			SELECT new com.akin.portfolio.domain.stats.DeviceRow(p.device, COUNT(p))
			FROM PageView p
			WHERE p.viewedAt >= :start AND p.viewedAt < :end
			GROUP BY p.device
			""")
	List<DeviceRow> countDevices(@Param("start") LocalDateTime start, @Param("end") LocalDateTime end);

	/** 페이지 경로별 조회 수 — 많은 순, 같으면 경로 순. limit개까지 (TA-5 "많이 본 페이지") */
	@Query("""
			SELECT new com.akin.portfolio.domain.stats.PathCountRow(p.path, COUNT(p))
			FROM PageView p
			WHERE p.viewedAt >= :start AND p.viewedAt < :end
			GROUP BY p.path
			ORDER BY COUNT(p) DESC, p.path
			""")
	List<PathCountRow> countPages(@Param("start") LocalDateTime start, @Param("end") LocalDateTime end,
			Limit limit);

	/** ref별 방문·조회·처음·마지막 조회 시각 (ref가 있는 행만) */
	@Query("""
			SELECT new com.akin.portfolio.domain.stats.RefRow(
			    p.refTag, SUM(CASE WHEN p.entry = TRUE THEN 1 ELSE 0 END), COUNT(p),
			    MIN(p.viewedAt), MAX(p.viewedAt))
			FROM PageView p
			WHERE p.viewedAt >= :start AND p.viewedAt < :end AND p.refTag IS NOT NULL
			GROUP BY p.refTag
			""")
	List<RefRow> countRefs(@Param("start") LocalDateTime start, @Param("end") LocalDateTime end);

	/** ref별로 본 페이지와 조회 수 */
	@Query("""
			SELECT new com.akin.portfolio.domain.stats.RefPageRow(p.refTag, p.path, COUNT(p))
			FROM PageView p
			WHERE p.viewedAt >= :start AND p.viewedAt < :end AND p.refTag IS NOT NULL
			GROUP BY p.refTag, p.path
			""")
	List<RefPageRow> countRefPages(@Param("start") LocalDateTime start, @Param("end") LocalDateTime end);
}
