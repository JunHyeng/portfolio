import { describe, expect, it } from 'vitest';
import type { StatsDay } from '../api/stats';
import { niceTicks, xLabelIndexes } from './chartScale';
import {
  addDays,
  barPercent,
  countDelta,
  formatCount,
  koreanRange,
  lastDays,
  percentDelta,
  previousRange,
  rangeDays,
  rangeError,
  relativeDateTime,
  shortDateWithDay,
  todayString,
  topSummary,
  trendSummary,
  viewsPerVisit,
} from './statsMath';

const day = (date: string, visits: number, views: number): StatsDay => ({
  date,
  visits,
  views,
  visitors: visits,
});

describe('기간 계산', () => {
  it('오늘까지 N일과 바로 앞 같은 길이 기간', () => {
    const range = lastDays(7, '2026-12-14');
    expect(range).toEqual({ from: '2026-12-08', to: '2026-12-14' });
    expect(rangeDays(range)).toBe(7);
    expect(previousRange(range)).toEqual({ from: '2026-12-01', to: '2026-12-07' });
  });

  it('달·해를 넘기는 날짜 더하기', () => {
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
    expect(addDays('2026-03-01', -1)).toBe('2026-02-28');
    expect(previousRange({ from: '2026-01-01', to: '2026-01-31' })).toEqual({
      from: '2025-12-01',
      to: '2025-12-31',
    });
  });

  it('브라우저 날짜로 오늘', () => {
    expect(todayString(new Date(2026, 11, 4, 23, 59))).toBe('2026-12-04');
  });

  it('직접 고른 기간 검사', () => {
    expect(rangeError({ from: '2026-12-01', to: '2026-12-14' })).toBeNull();
    expect(rangeError({ from: '', to: '2026-12-14' })).toContain('모두');
    expect(rangeError({ from: '2026-12-15', to: '2026-12-14' })).toContain('늦어요');
    expect(rangeError({ from: '2025-01-01', to: '2026-12-14' })).toContain('366일');
    expect(rangeError({ from: '2025-12-14', to: '2026-12-14' })).toBeNull(); // 366일 딱
  });
});

describe('글자', () => {
  it('천 단위 쉼표', () => {
    expect(formatCount(1027)).toBe('1,027');
  });

  it('기간 문장', () => {
    expect(koreanRange({ from: '2026-12-01', to: '2026-12-30' })).toBe('12월 1일~30일');
    expect(koreanRange({ from: '2026-11-14', to: '2026-12-13' })).toBe('11월 14일~12월 13일');
    expect(koreanRange({ from: '2025-12-15', to: '2026-01-03' })).toBe(
      '2025년 12월 15일~2026년 1월 3일',
    );
  });

  it('요일 붙은 날짜', () => {
    expect(shortDateWithDay('2026-12-02')).toBe('12/02 (수)');
  });

  it('오늘·어제·그 밖', () => {
    expect(relativeDateTime('2026-12-14T14:02:11', '2026-12-14')).toBe('오늘 14:02');
    expect(relativeDateTime('2026-12-13T10:41:00', '2026-12-14')).toBe('어제 10:41');
    expect(relativeDateTime('2026-12-10T18:20:00', '2026-12-14')).toBe('12/10 18:20');
  });
});

describe('증감', () => {
  it('비율 — 늘고 줄고 같고, 지난 값 0이면 비교 안 함', () => {
    expect(percentDelta(123, 100, '지난 7일')).toEqual({
      direction: 'up',
      text: '23%',
      label: '지난 7일보다 23% 늘었어요',
    });
    expect(percentDelta(50, 100, '지난 7일')?.direction).toBe('down');
    expect(percentDelta(100, 100, '지난 7일')?.direction).toBe('same');
    expect(percentDelta(5, 0, '지난 7일')).toBeNull();
  });

  it('개수 — 어제와 비교', () => {
    expect(countDelta(9, 12, '어제')).toEqual({
      direction: 'down',
      text: '어제보다 3',
      label: '어제보다 3회 적어요',
    });
    expect(countDelta(4, 4, '어제').direction).toBe('same');
  });

  it('방문당 페이지는 소수 첫째 자리, 방문 0이면 0', () => {
    expect(viewsPerVisit(1027, 342)).toBe(3);
    expect(viewsPerVisit(10, 4)).toBe(2.5);
    expect(viewsPerVisit(3, 0)).toBe(0);
  });
});

describe('요약 문장 (3-10 6장)', () => {
  it('추이 — 합계와 가장 많은 날', () => {
    expect(
      trendSummary([day('2026-12-01', 3, 10), day('2026-12-02', 5, 54), day('2026-12-03', 1, 2)]),
    ).toBe('3일 동안 방문 9회 · 페이지 조회 66회, 가장 많은 날 12월 2일(조회 54회).');
  });

  it('추이 — 기록이 없으면 빈 상태 문장', () => {
    expect(trendSummary([day('2026-12-01', 0, 0)])).toBe('1일 동안 아직 방문 기록이 없습니다.');
  });

  it('막대 표 — 가장 많은 항목과 개수', () => {
    const rows = [
      { label: '네이버', value: 18 },
      { label: 'Google', value: 4 },
      { label: 'GitHub', value: 0 },
    ];
    expect(topSummary(rows, '경로', '방문')).toBe('가장 많은 경로: 네이버 (방문 18회), 모두 2곳.');
    expect(topSummary([], '경로', '방문')).toBe('아직 방문 기록이 없습니다.');
  });

  it('막대 길이 비율', () => {
    expect(barPercent(5, 20)).toBe(25);
    expect(barPercent(0, 0)).toBe(0);
  });
});

describe('그래프 눈금', () => {
  it('보기 좋은 간격으로 가장 큰 값을 덮음', () => {
    expect(niceTicks(54)).toEqual([0, 20, 40, 60, 80]);
    expect(niceTicks(100)).toEqual([0, 25, 50, 75, 100]);
    expect(niceTicks(3)).toEqual([0, 1, 2, 3, 4]);
    expect(niceTicks(0)).toEqual([0, 1, 2, 3, 4]);
  });

  it('x축 글자는 너비에 맞춰 고르고 마지막 날은 꼭 넣음', () => {
    expect(xLabelIndexes(7, 600)).toEqual([0, 1, 2, 3, 4, 5, 6]);
    const thirty = xLabelIndexes(30, 280);
    expect(thirty[0]).toBe(0);
    expect(thirty[thirty.length - 1]).toBe(29);
    expect(thirty.length).toBeLessThanOrEqual(5);
    expect(xLabelIndexes(1, 300)).toEqual([0]);
  });
});
