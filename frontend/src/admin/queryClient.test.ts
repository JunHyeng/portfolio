import { describe, expect, it } from 'vitest';
import { ApiError, networkError } from './api/apiError';
import { shouldRetry } from './queryClient';

describe('shouldRetry', () => {
  it('서버가 깨어나는 중(네트워크)·5xx는 두 번까지 다시', () => {
    expect(shouldRetry(0, networkError())).toBe(true);
    expect(shouldRetry(1, new ApiError(503, 'HTTP_503', 'x'))).toBe(true);
    expect(shouldRetry(2, networkError())).toBe(false);
  });

  it('4xx(입력 오류·권한·없음)는 다시 해도 같으므로 바로 실패', () => {
    for (const status of [400, 401, 404, 409, 429]) {
      expect(shouldRetry(0, new ApiError(status, 'X', 'x'))).toBe(false);
    }
    expect(shouldRetry(0, new Error('other'))).toBe(false);
  });
});
