import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiRequest } from './client';

/** GET /api/admin/projects 목록 한 줄 (3-9) — 커버·기술 태그 포함, 이미지 목록 없음 */
export type ProjectSummary = {
  id: number;
  slug: string;
  title: string;
  period: string;
  coverUrl: string | null;
  stack: string[];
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

/** 화면에 먼저 반영(낙관적 갱신)하고, 실패하면 되돌리는 공통 틀 */
function useOptimisticProjects<V>(
  mutationFn: (variables: V) => Promise<unknown>,
  apply: (list: ProjectSummary[], variables: V) => ProjectSummary[],
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn,
    onMutate: async (variables: V) => {
      await queryClient.cancelQueries({ queryKey: projectsQueryKey });
      const previous = queryClient.getQueryData<ProjectSummary[]>(projectsQueryKey);
      if (previous) queryClient.setQueryData(projectsQueryKey, apply(previous, variables));
      return { previous };
    },
    onError: (_error, _variables, context) => {
      if (context?.previous) queryClient.setQueryData(projectsQueryKey, context.previous);
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: projectsQueryKey }),
  });
}

/** 공개 토글 — PATCH /api/admin/projects/{id}/visibility */
export function useToggleVisibility() {
  return useOptimisticProjects(
    ({ id, published }: { id: number; published: boolean }) =>
      apiRequest<ProjectSummary>(`/api/admin/projects/${id}/visibility`, {
        method: 'PATCH',
        json: { published },
      }),
    (list, { id, published }) =>
      list.map((project) => (project.id === id ? { ...project, published } : project)),
  );
}

/** 순서 변경 — PUT /api/admin/projects/order (모든 id를 새 순서대로) */
export function useReorderProjects() {
  return useOptimisticProjects(
    (ids: number[]) =>
      apiRequest<ProjectSummary[]>('/api/admin/projects/order', { method: 'PUT', json: { ids } }),
    (list, ids) => {
      const byId = new Map(list.map((project) => [project.id, project]));
      return ids.flatMap((id, index) => {
        const project = byId.get(id);
        return project ? [{ ...project, sortOrder: index + 1 }] : [];
      });
    },
  );
}

/** 삭제 — DELETE /api/admin/projects/{id} (서버가 남은 순서를 1부터 다시 매김) */
export function useDeleteProject() {
  return useOptimisticProjects(
    (id: number) => apiRequest<void>(`/api/admin/projects/${id}`, { method: 'DELETE' }),
    (list, id) =>
      list
        .filter((project) => project.id !== id)
        .map((project, index) => ({ ...project, sortOrder: index + 1 })),
  );
}

/** 이미지 한 장 (3-9) — 대체 텍스트 필수 */
export type ProjectImage = { url: string; alt: string };

/** 생성·수정 요청 본문 (3-9 ProjectSaveRequest) — published는 보내지 않음(공개는 PATCH) */
export type ProjectSaveBody = {
  slug: string;
  title: string;
  summary: string;
  period: string;
  team: string;
  role: string;
  stack: string[];
  coverUrl: string | null;
  images: ProjectImage[];
  problem: string;
  contributions: string;
  troubleshooting: string;
  results: string;
  githubUrl: string | null;
  demoUrl: string | null;
};

/** GET /api/admin/projects/{id} 상세 */
export type ProjectDetail = ProjectSaveBody & {
  id: number;
  published: boolean;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
};

export const projectQueryKey = (id: number) => ['projects', id] as const;

/** 프로젝트 하나 (수정 화면) */
export function useProject(id: number | null) {
  return useQuery({
    queryKey: projectQueryKey(id ?? 0),
    queryFn: ({ signal }) => apiRequest<ProjectDetail>(`/api/admin/projects/${id}`, { signal }),
    enabled: id !== null,
  });
}

/** 저장 — id가 없으면 생성(POST, 201) / 있으면 전체 수정(PUT). 끝나면 목록·상세를 다시 받음 */
export function useSaveProject() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, body }: { id: number | null; body: ProjectSaveBody }) =>
      id === null
        ? apiRequest<ProjectDetail>('/api/admin/projects', { method: 'POST', json: body })
        : apiRequest<ProjectDetail>(`/api/admin/projects/${id}`, { method: 'PUT', json: body }),
    onSuccess: (saved) => queryClient.setQueryData(projectQueryKey(saved.id), saved),
    onSettled: () => queryClient.invalidateQueries({ queryKey: projectsQueryKey }),
  });
}
