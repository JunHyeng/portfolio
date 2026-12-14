/**
 * 방문 통계 계산·글자 만들기 (TA-5) — 화면 없이 테스트할 수 있게 순수 함수만.
 * 날짜는 모두 'YYYY-MM-DD' 글자로 다룬다(시간대 영향 없게 UTC로만 계산).
 */
import type { StatsDay, StatsRange } from '../api/stats';

const DAY_MS = 86_400_000;
const WEEKDAYS = ['일', '월', '화', '수', '목', '금', '토'];
/** 서버와 같은 한도 — 한 번에 볼 수 있는 가장 긴 기간 */
export const MAX_RANGE_DAYS = 366;

const toUtc = (date: string) => Date.parse(`${date}T00:00:00Z`);
const fromUtc = (ms: number) => new Date(ms).toISOString().slice(0, 10);

/** 브라우저 기준 오늘 (관리자는 한국에서 보므로 서버 날짜와 같음) */
export function todayString(now: Date = new Date()): string {
  const pad = (value: number) => String(value).padStart(2, '0');
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

export function addDays(date: string, days: number): string {
  return fromUtc(toUtc(date) + days * DAY_MS);
}

/** 두 날짜를 모두 넣어 센 날 수 (같은 날이면 1) */
export function rangeDays(range: StatsRange): number {
  return Math.round((toUtc(range.to) - toUtc(range.from)) / DAY_MS) + 1;
}

/** 오늘까지 N일 */
export function lastDays(days: number, today: string): StatsRange {
  return { from: addDays(today, -(days - 1)), to: today };
}

/** 바로 앞의 같은 길이 기간 — 증감 비교용 */
export function previousRange(range: StatsRange): StatsRange {
  const days = rangeDays(range);
  return { from: addDays(range.from, -days), to: addDays(range.from, -1) };
}

/** 직접 고른 기간 검사 — 문제가 없으면 null, 있으면 안내 문장 */
export function rangeError(range: StatsRange): string | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(range.from) || !/^\d{4}-\d{2}-\d{2}$/.test(range.to)) {
    return '시작일과 끝 날을 모두 골라 주세요.';
  }
  if (range.from > range.to) return '시작일이 끝 날보다 늦어요.';
  if (rangeDays(range) > MAX_RANGE_DAYS) return `기간은 ${MAX_RANGE_DAYS}일까지 볼 수 있어요.`;
  return null;
}

/** 1,027 */
export function formatCount(value: number): string {
  return value.toLocaleString('ko-KR');
}

/** '2026-12-02' → '12/02' (그래프 축) */
export function shortDate(date: string): string {
  return `${date.slice(5, 7)}/${date.slice(8, 10)}`;
}

/** '2026-12-02' → '12/02 (수)' (그래프 말풍선) */
export function shortDateWithDay(date: string): string {
  return `${shortDate(date)} (${WEEKDAYS[new Date(toUtc(date)).getUTCDay()]})`;
}

/** '2026-12-02' → '12월 2일' (문장) */
export function koreanDate(date: string): string {
  return `${Number(date.slice(5, 7))}월 ${Number(date.slice(8, 10))}일`;
}

/** '12월 1일~30일' 또는 해·달이 다르면 '2025년 12월 15일~2026년 1월 3일' */
export function koreanRange(range: StatsRange): string {
  if (range.from.slice(0, 4) !== range.to.slice(0, 4)) {
    return `${range.from.slice(0, 4)}년 ${koreanDate(range.from)}~${range.to.slice(0, 4)}년 ${koreanDate(range.to)}`;
  }
  if (range.from.slice(0, 7) === range.to.slice(0, 7)) {
    return `${koreanDate(range.from)}~${Number(range.to.slice(8, 10))}일`;
  }
  return `${koreanDate(range.from)}~${koreanDate(range.to)}`;
}

export type Delta = {
  direction: 'up' | 'down' | 'same';
  /** 화면 글자: '23%' / '3' */
  text: string;
  /** 화면 읽기 프로그램용 문장: '지난 7일보다 23% 늘었어요' */
  label: string;
};

/** 비율 증감 — 지난 값이 0이면 비교할 수 없어 null */
export function percentDelta(current: number, previous: number, against: string): Delta | null {
  if (previous === 0) return null;
  const percent = Math.round(((current - previous) / previous) * 100);
  if (percent === 0) return { direction: 'same', text: '0%', label: `${against}와 같아요` };
  const up = percent > 0;
  return {
    direction: up ? 'up' : 'down',
    text: `${Math.abs(percent)}%`,
    label: `${against}보다 ${Math.abs(percent)}% ${up ? '늘었어요' : '줄었어요'}`,
  };
}

/** 개수 증감 — 어제와 비교하는 오늘 방문처럼 숫자가 작을 때 */
export function countDelta(current: number, previous: number, against: string): Delta {
  const diff = current - previous;
  if (diff === 0)
    return { direction: 'same', text: `${against}와 같음`, label: `${against}와 같아요` };
  const up = diff > 0;
  return {
    direction: up ? 'up' : 'down',
    text: `${against}보다 ${Math.abs(diff)}`,
    label: `${against}보다 ${Math.abs(diff)}회 ${up ? '많아요' : '적어요'}`,
  };
}

/** 방문당 페이지 — 방문이 없으면 0 */
export function viewsPerVisit(views: number, visits: number): number {
  return visits === 0 ? 0 : Math.round((views / visits) * 10) / 10;
}

/** 그래프 요약 문장 (3-10 6장) — "30일 동안 방문 342회 · 페이지 조회 1,027회, 가장 많은 날 12월 2일(조회 54회)" */
export function trendSummary(daily: StatsDay[]): string {
  const views = daily.reduce((sum, day) => sum + day.views, 0);
  if (views === 0) return `${daily.length}일 동안 아직 방문 기록이 없습니다.`;
  const visits = daily.reduce((sum, day) => sum + day.visits, 0);
  const top = daily.reduce((best, day) => (day.views > best.views ? day : best));
  return (
    `${daily.length}일 동안 방문 ${formatCount(visits)}회 · 페이지 조회 ${formatCount(views)}회, ` +
    `가장 많은 날 ${koreanDate(top.date)}(조회 ${formatCount(top.views)}회).`
  );
}

/** 막대 표 요약 문장 — "가장 많은 경로: 네이버 (방문 18회), 모두 4곳" */
export function topSummary(
  rows: { label: string; value: number }[],
  what: string,
  unit: string,
  counter = '곳',
): string {
  const top = rows.find((row) => row.value > 0);
  if (!top) return '아직 방문 기록이 없습니다.';
  const count = rows.filter((row) => row.value > 0).length;
  return `가장 많은 ${what}: ${top.label} (${unit} ${formatCount(top.value)}회)${count > 1 ? `, 모두 ${count}${counter}` : ''}.`;
}

/** 막대 길이 비율 (0~100) — 가장 큰 값 기준, 0이면 0 */
export function barPercent(value: number, max: number): number {
  return max <= 0 ? 0 : Math.round((value / max) * 1000) / 10;
}

/** 서버 시각 → '오늘 14:02' / '어제 10:41' / '12/10 18:20' */
export function relativeDateTime(value: string, today: string): string {
  const date = value.slice(0, 10);
  const time = value.slice(11, 16);
  if (date === today) return `오늘 ${time}`;
  if (date === addDays(today, -1)) return `어제 ${time}`;
  return `${shortDate(date)} ${time}`;
}
