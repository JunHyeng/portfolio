import { apiRequest } from './client';

/** POST /api/auth/login 응답 (3-9) */
export type LoginResponse = {
  accessToken: string;
  /** 유효 시간(초) — 7200 */
  expiresIn: number;
};

export function login(username: string, password: string): Promise<LoginResponse> {
  return apiRequest<LoginResponse>('/api/auth/login', {
    method: 'POST',
    json: { username, password },
  });
}
