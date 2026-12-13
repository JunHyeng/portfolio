import { useQuery } from '@tanstack/react-query';
import { apiRequest } from './client';

export type ServerHealth = {
  /** 응답까지 걸린 시간(ms) */
  elapsedMs: number;
};

export const healthQueryKey = ['health'] as const;

/** GET /api/health — 걸린 시간을 같이 잰다 (잠든 서버는 깨어날 때까지 최대 1분) */
export async function fetchHealth(signal?: AbortSignal): Promise<ServerHealth> {
  const start = performance.now();
  await apiRequest<{ status: string }>('/api/health', { signal });
  return { elapsedMs: Math.round(performance.now() - start) };
}

/**
 * 서버 상태 — 로그인 화면·관리자 레이아웃이 같은 값을 나눠 쓴다 (한 번만 호출).
 * 5분마다 다시 확인해 "서버 켜짐" 표시가 오래된 값이 되지 않게.
 */
export function useServerHealth() {
  return useQuery({
    queryKey: healthQueryKey,
    queryFn: ({ signal }) => fetchHealth(signal),
    staleTime: 60_000,
    refetchInterval: 5 * 60_000,
  });
}
