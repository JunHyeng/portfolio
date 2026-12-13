import { useQuery } from '@tanstack/react-query';
import { apiRequest } from './client';

/** GET /api/admin/projects 목록 한 줄 (3-9) — 태그·이미지 없음 */
export type ProjectSummary = {
  id: number;
  slug: string;
  title: string;
  period: string;
  published: boolean;
  sortOrder: number;
  /** 서버 시각 그대로 (예: 2026-12-13T19:40:25.52) */
  updatedAt: string;
};

export const projectsQueryKey = ['projects'] as const;

export function fetchProjects(signal?: AbortSignal): Promise<ProjectSummary[]> {
  return apiRequest<ProjectSummary[]>('/api/admin/projects', { signal });
}

/** 프로젝트 목록 (순서대로, 비공개 포함) */
export function useProjects() {
  return useQuery({
    queryKey: projectsQueryKey,
    queryFn: ({ signal }) => fetchProjects(signal),
  });
}
