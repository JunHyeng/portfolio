package com.akin.portfolio.domain.stats.dto;

import com.akin.portfolio.domain.track.Device;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

/**
 * 방문 통계 응답 (3-9 "GET /api/admin/stats") — 관리자 대시보드·방문 통계 화면이 그대로 그린다.
 *
 * @param from      기간 시작일 (포함)
 * @param to        기간 끝 날 (포함)
 * @param totals    기간 합계. visitors는 날짜별 순방문자의 합 = 추정치
 * @param daily     from ~ to 모든 날짜 (기록이 없는 날도 0으로)
 * @param projects  프로젝트별 조회 수, 많은 순. 지운 프로젝트는 title null
 * @param referrers 유입 도메인별 방문 수, 많은 순 10개. host null = 직접 입력·북마크
 * @param devices   기기별 조회 수 (세 기기 모두, 없으면 0)
 * @param pages     페이지 경로별 조회 수, 많은 순 10개 (TA-5)
 * @param refs      {@code ?ref}별 방문·조회·처음/마지막 조회 시각과 본 페이지, 방문 많은 순
 */
public record StatsResponse(
		LocalDate from,
		LocalDate to,
		Totals totals,
		List<Daily> daily,
		List<ProjectViews> projects,
		List<Referrer> referrers,
		Map<Device, Long> devices,
		List<PageViews> pages,
		List<Ref> refs) {

	public record Totals(long visits, long views, long visitors) {
	}

	public record Daily(LocalDate date, long visits, long views, long visitors) {
	}

	public record ProjectViews(String slug, String title, long views) {
	}

	public record Referrer(String host, long visits) {
	}

	public record PageViews(String path, long views) {
	}

	/** firstViewedAt·lastViewedAt: 기간 안에서 그 ref가 붙은 첫·마지막 조회 시각 (한국 시각) */
	public record Ref(String tag, long visits, long views, LocalDateTime firstViewedAt,
			LocalDateTime lastViewedAt, List<RefPage> pages) {
	}

	public record RefPage(String path, long views) {
	}
}
