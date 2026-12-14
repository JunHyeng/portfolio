import { describe, expect, it } from 'vitest';
import type { ProjectSummary } from '../api/projects';
import type { Stats } from '../api/stats';

import {
  devicePercents,
  isRecent,
  pageList,
  pageName,
  projectTitles,
  projectViewRows,
  referrerLabel,
  refLink,
} from './statsLabels';

const project = (
  slug: string,
  title: string,
  sortOrder: number,
  published = true,
): ProjectSummary => ({
  id: sortOrder,
  slug,
  title,
  period: '',
  coverUrl: null,
  stack: [],
  published,
  sortOrder,
  updatedAt: '2026-12-01T00:00:00',
});

const stats = (projects: Stats['projects']): Stats => ({
  from: '2026-12-08',
  to: '2026-12-14',
  totals: { visits: 0, views: 0, visitors: 0 },
  daily: [],
  projects,
  referrers: [],
  devices: { DESKTOP: 0, MOBILE: 0, TABLET: 0 },
  pages: [],
  refs: [],
});

describe('이름 바꾸기', () => {
  it('유입 도메인 — 아는 곳은 한국어, 모르면 그대로, null은 직접 입력', () => {
    expect(referrerLabel('search.naver.com')).toBe('네이버 검색');
    expect(referrerLabel('example.com')).toBe('example.com');
    expect(referrerLabel(null)).toBe('직접 입력·북마크');
  });

  it('페이지 경로 — 고정 페이지·프로젝트 제목·모르면 경로', () => {
    const titles = new Map([['akin-portfolio', 'Akin Portfolio']]);
    expect(pageName('/', titles)).toBe('홈');
    expect(pageName('/projects/akin-portfolio', titles)).toBe('Akin Portfolio');
    expect(pageName('/projects/gone', titles)).toBe('/projects/gone');
    expect(pageList([{ path: '/' }, { path: '/about' }, { path: '/contact' }], titles, 2)).toBe(
      '홈 · About 외 1',
    );
  });
});

describe('프로젝트별 조회', () => {
  it('조회 없는 프로젝트도 0으로, 지운 프로젝트는 표시, 많은 순·같으면 관리자 순서', () => {
    const rows = projectViewRows(
      stats([
        { slug: 'b', title: 'B', views: 5 },
        { slug: 'gone', title: null, views: 2 },
      ]),
      [project('a', 'A', 1), project('b', 'B', 2), project('c', 'C', 3, false)],
    );
    expect(rows).toEqual([
      { key: 'b', label: 'B', value: 5 },
      { key: 'gone', label: '지운 프로젝트 (gone)', value: 2 },
      { key: 'a', label: 'A', value: 0 },
      { key: 'c', label: 'C', value: 0 },
    ]);
  });

  it('제목 지도 — 관리자 목록이 통계보다 우선', () => {
    const titles = projectTitles(stats([{ slug: 'a', title: '옛 제목', views: 1 }]), [
      project('a', '새 제목', 1),
    ]);
    expect(titles.get('a')).toBe('새 제목');
  });
});

describe('기기·회사 링크', () => {
  it('기기 비율 — 합이 0이면 모두 0', () => {
    expect(devicePercents({ DESKTOP: 62, MOBILE: 34, TABLET: 4 })).toEqual({
      DESKTOP: 62,
      MOBILE: 34,
      TABLET: 4,
    });
    expect(devicePercents({ DESKTOP: 0, MOBILE: 0, TABLET: 0 })).toEqual({
      DESKTOP: 0,
      MOBILE: 0,
      TABLET: 0,
    });
  });

  it('최근 24시간 안 방문이면 새 방문', () => {
    expect(isRecent('2026-12-13T15:00:00', '2026-12-14', '14:30')).toBe(true);
    expect(isRecent('2026-12-13T14:00:00', '2026-12-14', '14:30')).toBe(false);
  });

  it('회사 링크 주소', () => {
    expect(refLink('kakao', 'https://akin.vercel.app')).toBe('https://akin.vercel.app/?ref=kakao');
  });
});
