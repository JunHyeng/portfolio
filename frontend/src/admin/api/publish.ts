import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { pendingStore } from '../pendingChanges';
import { apiRequest } from './client';

/** 사이트 반영 기록 (3-9) — REQUESTED: Vercel이 빌드 요청을 받음 / FAILED: 호출 실패 */
export type PublishRecord = {
  status: 'REQUESTED' | 'FAILED';
  /** 서버 시각 그대로 (예: 2026-12-13T19:40:25.52) */
  requestedAt: string;
};

export const latestPublishQueryKey = ['publish', 'latest'] as const;

/** 마지막 반영 기록 — 한 번도 없으면 null (서버 204) */
export async function fetchLatestPublish(signal?: AbortSignal): Promise<PublishRecord | null> {
  return (
    (await apiRequest<PublishRecord | undefined>('/api/admin/publish/latest', { signal })) ?? null
  );
}

export function useLatestPublish() {
  return useQuery({
    queryKey: latestPublishQueryKey,
    queryFn: ({ signal }) => fetchLatestPublish(signal),
  });
}

/**
 * [사이트에 반영] — 성공·실패 모두 기록이 바뀌므로 끝나면 마지막 기록을 다시 받는다.
 * 성공하면 "반영 안 된 변경" 목록을 비운다.
 */
export function usePublish() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => apiRequest<PublishRecord>('/api/admin/publish', { method: 'POST' }),
    onSuccess: () => pendingStore.clear(),
    onSettled: () => queryClient.invalidateQueries({ queryKey: latestPublishQueryKey }),
  });
}
