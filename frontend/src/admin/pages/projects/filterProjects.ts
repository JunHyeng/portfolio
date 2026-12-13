import type { ProjectSummary } from '../../api/projects';

export type VisibilityFilter = 'all' | 'public' | 'private';

/** 검색어(제목·slug·기술, 대소문자 무시) + 공개 상태로 거르기 — 순서는 그대로 */
export function filterProjects(
  list: ProjectSummary[],
  query: string,
  visibility: VisibilityFilter,
): ProjectSummary[] {
  const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  return list.filter((project) => {
    if (visibility === 'public' && !project.published) return false;
    if (visibility === 'private' && project.published) return false;
    const haystack = [project.title, project.slug, ...project.stack].join(' ').toLowerCase();
    return words.every((word) => haystack.includes(word));
  });
}

/** id 하나를 delta만큼(-1 위로, +1 아래로) 옮긴 새 순서. 끝이라 못 옮기면 null */
export function moveId(ids: number[], id: number, delta: -1 | 1): number[] | null {
  const from = ids.indexOf(id);
  const to = from + delta;
  if (from < 0 || to < 0 || to >= ids.length) return null;
  const next = [...ids];
  next.splice(from, 1);
  next.splice(to, 0, id);
  return next;
}
