import { describe, expect, it } from 'vitest';
import type { Project } from '../../types/content';
import {
  emptyRowText,
  nextProject,
  pad2,
  stackPreview,
  startYear,
  stepColumns,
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

describe('stepColumns', () => {
  it('카드 수만큼, 1~4열', () => {
    expect(stepColumns(1)).toBe(1);
    expect(stepColumns(3)).toBe(3);
    expect(stepColumns(4)).toBe(4);
    expect(stepColumns(6)).toBe(4);
    expect(stepColumns(0)).toBe(1);
  });
});
