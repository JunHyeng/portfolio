import { describe, expect, it } from 'vitest';
import type { ProjectSummary } from '../../api/projects';
import { filterProjects, moveId } from './filterProjects';

const project = (
  id: number,
  title: string,
  published: boolean,
  stack: string[],
): ProjectSummary => ({
  id,
  slug: title.toLowerCase().replace(/\s+/g, '-'),
  title,
  period: '',
  coverUrl: null,
  stack,
  published,
  sortOrder: id,
  updatedAt: '2026-12-13T10:00:00',
});

const list = [
  project(1, 'Akin Portfolio', true, ['React', 'Spring']),
  project(2, 'Sample Project', true, ['Java', 'JPA']),
  project(3, 'Draft Project', false, ['TypeScript']),
];

describe('프로젝트 목록 거르기', () => {
  it('공개 상태로 거른다', () => {
    expect(filterProjects(list, '', 'all')).toHaveLength(3);
    expect(filterProjects(list, '', 'public').map((p) => p.id)).toEqual([1, 2]);
    expect(filterProjects(list, '', 'private').map((p) => p.id)).toEqual([3]);
  });

  it('제목·slug·기술에서 대소문자 없이 찾고, 단어는 모두 맞아야 한다', () => {
    expect(filterProjects(list, 'jpa', 'all').map((p) => p.id)).toEqual([2]);
    expect(filterProjects(list, '  project  ', 'all').map((p) => p.id)).toEqual([2, 3]);
    expect(filterProjects(list, 'draft-project', 'all').map((p) => p.id)).toEqual([3]);
    expect(filterProjects(list, 'project react', 'all')).toEqual([]);
    expect(filterProjects(list, 'project', 'private').map((p) => p.id)).toEqual([3]);
  });
});

describe('한 칸 옮기기', () => {
  it('위·아래로 한 칸, 끝이면 null', () => {
    expect(moveId([1, 2, 3], 2, -1)).toEqual([2, 1, 3]);
    expect(moveId([1, 2, 3], 2, 1)).toEqual([1, 3, 2]);
    expect(moveId([1, 2, 3], 1, -1)).toBeNull();
    expect(moveId([1, 2, 3], 3, 1)).toBeNull();
    expect(moveId([1, 2, 3], 9, 1)).toBeNull();
  });
});
