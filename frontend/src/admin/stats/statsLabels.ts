/** 방문 통계 화면 글자 — 유입 도메인·페이지 경로·프로젝트를 사람이 읽는 이름으로 (TA-5) */
import type { ProjectSummary } from '../api/projects';
import type { Stats, StatsDevice } from '../api/stats';
import { addDays } from './statsMath';

/** 자주 오는 도메인의 한국어 이름 — 목록에 없으면 도메인 그대로 */
const KNOWN_HOSTS: Record<string, string> = {
  'google.com': 'Google',
  'naver.com': '네이버',
  'search.naver.com': '네이버 검색',
  'daum.net': '다음',
  'github.com': 'GitHub',
  'linkedin.com': 'LinkedIn',
  'saramin.co.kr': '사람인',
  'jobkorea.co.kr': '잡코리아',
  'wanted.co.kr': '원티드',
  'rallit.com': '랠릿',
  'programmers.co.kr': '프로그래머스',
};

/** null = 직접 입력·북마크 */
export function referrerLabel(host: string | null): string {
  if (host === null) return '직접 입력·북마크';
  return KNOWN_HOSTS[host] ?? host;
}

const PAGE_NAMES: Record<string, string> = {
  '/': '홈',
  '/about': 'About',
  '/projects': 'Projects',
  '/contact': 'Contact',
};

/** 경로 → 짧은 이름 ('/' → '홈', '/projects/akin-portfolio' → 그 프로젝트 제목) */
export function pageName(path: string, titles: Map<string, string>): string {
  if (PAGE_NAMES[path]) return PAGE_NAMES[path];
  const slug = path.startsWith('/projects/') ? path.slice('/projects/'.length) : null;
  return (slug && titles.get(slug)) ?? path;
}

/** '본 페이지' 칸 — 많이 본 순 이름들. limit을 넘으면 '외 N' */
export function pageList(
  pages: { path: string }[],
  titles: Map<string, string>,
  limit = Infinity,
): string {
  const names = pages.map((page) => pageName(page.path, titles));
  if (names.length <= limit) return names.join(' · ');
  return `${names.slice(0, limit).join(' · ')} 외 ${names.length - limit}`;
}

/** slug → 제목 (통계 응답 + 관리자 프로젝트 목록) */
export function projectTitles(
  stats: Stats | undefined,
  projects: ProjectSummary[] | undefined,
): Map<string, string> {
  const titles = new Map<string, string>();
  stats?.projects.forEach((row) => row.title && titles.set(row.slug, row.title));
  projects?.forEach((project) => titles.set(project.slug, project.title));
  return titles;
}

export type ProjectViewRow = { key: string; label: string; value: number };

/**
 * 프로젝트별 조회 — 조회가 없는 프로젝트(비공개 포함)도 0으로, 지운 프로젝트는 '지운 프로젝트 (slug)'.
 * 많은 순, 같으면 관리자 목록 순서
 */
export function projectViewRows(
  stats: Stats | undefined,
  projects: ProjectSummary[] | undefined,
): ProjectViewRow[] {
  const views = new Map(stats?.projects.map((row) => [row.slug, row.views]) ?? []);
  const rows: (ProjectViewRow & { order: number })[] = (projects ?? []).map((project) => ({
    key: project.slug,
    label: project.title,
    value: views.get(project.slug) ?? 0,
    order: project.sortOrder,
  }));
  const known = new Set(rows.map((row) => row.key));
  stats?.projects
    .filter((row) => !known.has(row.slug))
    .forEach((row) =>
      rows.push({
        key: row.slug,
        label: row.title ?? `지운 프로젝트 (${row.slug})`,
        value: row.views,
        order: Number.MAX_SAFE_INTEGER,
      }),
    );
  return rows
    .sort((a, b) => b.value - a.value || a.order - b.order)
    .map(({ key, label, value }) => ({ key, label, value }));
}

/** 비율(%) — 합이 0이면 모두 0 */
export function devicePercents(devices: Record<StatsDevice, number>): Record<StatsDevice, number> {
  const total = devices.DESKTOP + devices.MOBILE + devices.TABLET;
  const percent = (value: number) => (total === 0 ? 0 : Math.round((value / total) * 100));
  return {
    DESKTOP: percent(devices.DESKTOP),
    MOBILE: percent(devices.MOBILE),
    TABLET: percent(devices.TABLET),
  };
}

/** 회사 링크 주소 — 관리자 화면과 사이트는 같은 주소에서 열린다(/admin) */
export function refLink(ref: string, origin: string = window.location.origin): string {
  return `${origin}/?ref=${ref}`;
}

/** 최근 24시간 안에 방문 — 초록 점 + "새 방문" 글자 (색만으로 알리지 않게) */
export function isRecent(lastViewedAt: string, today: string, nowTime: string): boolean {
  const yesterdaySameTime = `${addDays(today, -1)}T${nowTime}`;
  return lastViewedAt >= yesterdaySameTime;
}
