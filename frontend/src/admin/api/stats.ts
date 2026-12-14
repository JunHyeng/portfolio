import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { apiRequest } from './client';

/** 기기 (서버가 User-Agent로 나눔) */
export type StatsDevice = 'DESKTOP' | 'MOBILE' | 'TABLET';

/** 날짜 하나 — visitors는 그날의 서로 다른 방문자(추정) */
export type StatsDay = { date: string; visits: number; views: number; visitors: number };

/** ?ref 하나 — 시각은 서버 시각 글자 그대로(한국 시각, 예: 2026-12-13T14:02:11) */
export type StatsRef = {
  tag: string;
  visits: number;
  views: number;
  firstViewedAt: string;
  lastViewedAt: string;
  pages: { path: string; views: number }[];
};

/** GET /api/admin/stats 응답 (3-9) */
export type Stats = {
  from: string;
  to: string;
  totals: { visits: number; views: number; visitors: number };
  daily: StatsDay[];
  /** 지운 프로젝트는 title null */
  projects: { slug: string; title: string | null; views: number }[];
  /** host null = 직접 입력·북마크 */
  referrers: { host: string | null; visits: number }[];
  devices: Record<StatsDevice, number>;
  pages: { path: string; views: number }[];
  refs: StatsRef[];
};

/** 기간 — YYYY-MM-DD, 둘 다 포함 */
export type StatsRange = { from: string; to: string };

export function fetchStats(range: StatsRange, signal?: AbortSignal): Promise<Stats> {
  const query = new URLSearchParams({ from: range.from, to: range.to });
  return apiRequest<Stats>(`/api/admin/stats?${query.toString()}`, { signal });
}

/** 방문 통계 — 기간이 바뀌는 동안 이전 결과를 그대로 보여 준다(화면이 비었다 채워지며 깜빡이지 않게) */
export function useStats(range: StatsRange, enabled = true) {
  return useQuery({
    queryKey: ['stats', range.from, range.to],
    queryFn: ({ signal }) => fetchStats(range, signal),
    placeholderData: keepPreviousData,
    enabled,
  });
}
