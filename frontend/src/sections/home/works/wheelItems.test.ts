import { describe, expect, it } from 'vitest';
import type { Project } from '../../../types/content';
import { buildWheelItems, cardPose, litFor, parseActiveParam, wheelOffset } from './wheelItems';

function makeProject(slug: string, order: number, extra: Partial<Project> = {}): Project {
  return {
    slug,
    order,
    title: slug,
    summary: '',
    period: '',
    team: '',
    role: '',
    stack: [],
    coverUrl: null,
    images: [],
    problem: '',
    contributions: '',
    troubleshooting: '',
    results: '',
    githubUrl: null,
    demoUrl: null,
    ...extra,
  };
}

describe('buildWheelItems', () => {
  it('프로젝트가 2개면 Coming soon 3장을 채워 5장', () => {
    const items = buildWheelItems([makeProject('a', 1), makeProject('b', 2)], 5);
    expect(items.map((i) => i.kind)).toEqual([
      'project',
      'project',
      'placeholder',
      'placeholder',
      'placeholder',
    ]);
    expect(new Set(items.map((i) => i.key)).size).toBe(5);
  });

  it('프로젝트가 없으면 전부 Coming soon', () => {
    const items = buildWheelItems([], 5);
    expect(items).toHaveLength(5);
    expect(items.every((i) => i.kind === 'placeholder')).toBe(true);
  });

  it('minCount보다 많으면 자르지 않고 전부 넣음', () => {
    const projects = Array.from({ length: 7 }, (_, i) => makeProject(`p${i}`, i + 1));
    const items = buildWheelItems(projects, 5);
    expect(items).toHaveLength(7);
    expect(items.every((i) => i.kind === 'project')).toBe(true);
  });

  it('maxCount를 주면 order 순 앞에서 그만큼만 (메인 휠은 최대 5장)', () => {
    const projects = Array.from({ length: 7 }, (_, i) => makeProject(`p${7 - i}`, 7 - i));
    const items = buildWheelItems(projects, 5, 5);
    expect(items.map((i) => i.key)).toEqual(['p1', 'p2', 'p3', 'p4', 'p5']);
  });

  it('order 순으로 정렬', () => {
    const items = buildWheelItems([makeProject('second', 2), makeProject('first', 1)]);
    expect(items.slice(0, 2).map((i) => i.key)).toEqual(['first', 'second']);
  });

  it('대표 이미지: 갤러리 첫 장 → 커버 → null', () => {
    const items = buildWheelItems([
      makeProject('g', 1, {
        coverUrl: '/cover.png',
        images: [
          { url: '/g1.png', alt: '첫 장' },
          { url: '/g2.png', alt: '둘째 장' },
        ],
      }),
      makeProject('c', 2, { coverUrl: '/cover.png' }),
      makeProject('n', 3),
    ]);
    const urls = items.map((i) => (i.kind === 'project' ? i.imageUrl : 'none'));
    expect(urls).toEqual(['/g1.png', '/cover.png', null, 'none', 'none']);
    expect(items[0].kind === 'project' && items[0].imageAlt).toBe('첫 장');
  });
});

describe('wheelOffset', () => {
  it('정면 기준 양옆으로 가까운 쪽을 센다 (5장)', () => {
    expect([0, 1, 2, 3, 4].map((i) => wheelOffset(i, 0, 5))).toEqual([0, 1, 2, -2, -1]);
    expect([0, 1, 2, 3, 4].map((i) => wheelOffset(i, 3, 5))).toEqual([2, -2, -1, 0, 1]);
  });

  it('스크롤 중 소수 인덱스도 받음', () => {
    expect(wheelOffset(1, 0.5, 5)).toBeCloseTo(0.5);
    expect(wheelOffset(0, 0.5, 5)).toBeCloseTo(-0.5);
    expect(wheelOffset(3, 0.5, 5)).toBeCloseTo(2.5);
  });
});

describe('cardPose', () => {
  it('시안 좌표와 맞음 (정면 / 한 칸 / 두 칸)', () => {
    expect(cardPose(0)).toEqual({ x: 0, y: 0, rotate: 0, scale: 1 });
    const one = cardPose(1);
    expect(one.x).toBeCloseTo(295, -1);
    expect(one.y).toBeCloseTo(44, -1);
    expect(one.rotate).toBeCloseTo(7.65);
    expect(one.scale).toBeCloseTo(0.833);
    const minusTwo = cardPose(-2);
    expect(minusTwo.x).toBeCloseTo(-565, -1);
    expect(minusTwo.y).toBeCloseTo(173, -1);
    expect(minusTwo.rotate).toBeCloseTo(-15.3);
    expect(minusTwo.scale).toBeCloseTo(0.75);
  });
});

describe('parseActiveParam', () => {
  it('1부터 세는 번호를 index로 바꿈, 잘못된 값은 null', () => {
    expect(parseActiveParam('1', 5)).toBe(0);
    expect(parseActiveParam('5', 5)).toBe(4);
    expect(parseActiveParam('0', 5)).toBeNull();
    expect(parseActiveParam('6', 5)).toBeNull();
    expect(parseActiveParam('abc', 5)).toBeNull();
    expect(parseActiveParam(null, 5)).toBeNull();
  });
});

describe('litFor', () => {
  it('정면 카드까지의 비율만큼 눈금이 밝아짐 (30칸)', () => {
    expect(litFor(0, 5)).toBe(6); // 시안: 01 / 05 → 0~6번 눈금
    expect(litFor(2, 5)).toBe(18);
    expect(litFor(4, 5)).toBe(30); // 마지막이면 전부
    expect(litFor(0.5, 5)).toBe(9); // 스크롤 중간
  });
});
