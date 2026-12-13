import { QueryClient } from '@tanstack/react-query';
import { ApiError, NETWORK_ERROR } from './api/apiError';

/** 네트워크 오류(서버 깨어나는 중)·5xx만 다시 시도 — 4xx(입력 오류·권한 없음)는 다시 해도 같으므로 바로 실패 */
export function shouldRetry(failureCount: number, error: unknown): boolean {
  if (failureCount >= 2) return false;
  if (error instanceof ApiError) {
    return error.code === NETWORK_ERROR || error.status >= 500;
  }
  return false;
}

/**
 * 관리자 화면의 서버 데이터 캐시 (TanStack Query).
 * - 30초 동안은 같은 목록을 다시 받지 않음
 * - 창으로 돌아올 때 자동 새로고침 끔 (편집 중인 폼이 바뀌지 않게)
 * - 저장(mutation)은 자동으로 다시 시도하지 않음 (두 번 저장 방지)
 */
export function createQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 30_000,
        refetchOnWindowFocus: false,
        retry: shouldRetry,
      },
      mutations: {
        retry: false,
      },
    },
  });
}
