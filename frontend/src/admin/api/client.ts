import { tokenStore, type TokenStore } from '../auth/tokenStore';
import { ApiError, networkError, toApiError } from './apiError';

/**
 * 관리자 API 호출 — fetch + JWT (3-9).
 * - 로그인돼 있으면 Authorization: Bearer 토큰을 붙인다
 * - 토큰을 보냈는데 401이면 토큰이 만료·무효 → 지우고(로그인 화면으로) 오류를 던진다
 * - 실패는 모두 ApiError (서버에 못 닿으면 code NETWORK_ERROR)
 */

/** API 서버 주소 — dev: .env.development / 운영: Vercel 환경변수 VITE_API_URL (3-7) */
export const API_URL = (import.meta.env.VITE_API_URL ?? '').replace(/\/+$/, '');

type RequestOptions = {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  /** JSON으로 보낼 본문 */
  json?: unknown;
  /** 파일 업로드 (Content-Type은 브라우저가 정함) */
  formData?: FormData;
  signal?: AbortSignal;
};

type ClientDeps = {
  store: TokenStore;
  baseUrl: string;
  fetchFn: typeof fetch;
};

export function createApiClient({ store, baseUrl, fetchFn }: ClientDeps) {
  return async function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
    const headers = new Headers({ Accept: 'application/json' });
    const token = store.getToken();
    if (token) headers.set('Authorization', `Bearer ${token}`);

    let body: BodyInit | undefined;
    if (options.formData) {
      body = options.formData;
    } else if (options.json !== undefined) {
      headers.set('Content-Type', 'application/json');
      body = JSON.stringify(options.json);
    }

    let response: Response;
    try {
      response = await fetchFn(`${baseUrl}${path}`, {
        method: options.method ?? 'GET',
        headers,
        body,
        signal: options.signal,
      });
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') throw error;
      throw networkError();
    }

    if (response.status === 401 && token) {
      store.clear(true);
    }
    if (response.status === 204) {
      return undefined as T;
    }

    const text = await response.text();
    let data: unknown = undefined;
    if (text) {
      try {
        data = JSON.parse(text);
      } catch {
        data = undefined;
      }
    }

    if (!response.ok) {
      throw toApiError(response.status, data);
    }
    return data as T;
  };
}

/** 앱 전체가 쓰는 호출 함수 */
export const apiRequest = createApiClient({
  store: tokenStore,
  baseUrl: API_URL,
  fetchFn: (...args) => fetch(...args),
});

export { ApiError };
