import { describe, expect, it } from 'vitest';
import type { Project } from '../../types/content';
import {
  emptyRowText,
  listItems,
  nextProject,
  pad2,
  stackPreview,
  startYear,
  troubleSteps,
} from './projectText';

const p = (slug: string) => ({ slug }) as Project;

describe('pad2 / startYear', () => {
  it('번호를 두 자리로', () => {
    expect(pad2(1)).toBe('01');
    expect(pad2(12)).toBe('12');
  });

  it('기간의 시작 연도', () => {
    expect(startYear('2026.12 – 2027.01')).toBe('2026');
    expect(startYear('2024')).toBe('2024');
    expect(startYear('')).toBe('');
  });
});

describe('emptyRowText', () => {
  it('0개 / 1~3개 / 4개 이상', () => {
    expect(emptyRowText(0)).toMatch(/First/);
    expect(emptyRowText(1)).toMatch(/Next/);
    expect(emptyRowText(3)).toMatch(/Next/);
    expect(emptyRowText(4)).toBeNull();
  });
});

describe('stackPreview', () => {
  it('앞 3개 + 나머지 수', () => {
    expect(stackPreview(['a', 'b', 'c', 'd', 'e'])).toEqual({ shown: ['a', 'b', 'c'], rest: 2 });
    expect(stackPreview(['a'])).toEqual({ shown: ['a'], rest: 0 });
  });
});

describe('nextProject', () => {
  it('다음 것, 마지막이면 처음으로', () => {
    const list = [p('a'), p('b'), p('c')];
    expect(nextProject(list, 'a')?.slug).toBe('b');
    expect(nextProject(list, 'c')?.slug).toBe('a');
  });

  it('1개뿐이면 null', () => {
    expect(nextProject([p('a')], 'a')).toBeNull();
  });
});

describe('listItems', () => {
  it('글머리를 떼고 빈 줄은 버림', () => {
    expect(listItems('- 하나\n- 둘\n\n* 셋')).toEqual(['하나', '둘', '셋']);
  });
});

describe('troubleSteps', () => {
  it('### 제목마다 단계 하나', () => {
    expect(troubleSteps('### 문제\n오류\n\n### 원인\n이유')).toEqual([
      { title: '문제', body: '오류' },
      { title: '원인', body: '이유' },
    ]);
  });

  it('제목이 없으면 통째로 한 단계, 비었으면 빈 배열', () => {
    expect(troubleSteps('그냥 글')).toEqual([{ title: '', body: '그냥 글' }]);
    expect(troubleSteps('  ')).toEqual([]);
  });
});
