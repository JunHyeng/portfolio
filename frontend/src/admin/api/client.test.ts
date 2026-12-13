import { describe, expect, it, vi, type Mock } from 'vitest';
import type { TokenStore } from '../auth/tokenStore';
import { ApiError, NETWORK_ERROR } from './apiError';
import { createApiClient } from './client';

function fakeStore(token: string | null) {
  return {
    getToken: () => token,
    clear: vi.fn(),
  } as unknown as TokenStore & { clear: ReturnType<typeof vi.fn> };
}

function json(status: number, body: unknown): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

function setup(token: string | null, response: Response | Error) {
  const store = fakeStore(token);
  const fetchFn = vi.fn<typeof fetch>(async () => {
    if (response instanceof Error) throw response;
    return response;
  });
  const request = createApiClient({ store, baseUrl: 'http://api.test', fetchFn });
  return { store, fetchFn, request };
}

function sentInit(fetchFn: Mock<typeof fetch>): RequestInit {
  return fetchFn.mock.calls[0][1] as RequestInit;
}

describe('apiRequest', () => {
  it('토큰이 있으면 Bearer를 붙이고 JSON 본문을 보낸다', async () => {
    const { fetchFn, request } = setup('tok', json(200, { ok: 1 }));

    await expect(request('/api/x', { method: 'POST', json: { a: 1 } })).resolves.toEqual({ ok: 1 });

    expect(fetchFn.mock.calls[0][0]).toBe('http://api.test/api/x');
    const init = sentInit(fetchFn);
    const headers = new Headers(init.headers);
    expect(init.method).toBe('POST');
    expect(headers.get('Authorization')).toBe('Bearer tok');
    expect(headers.get('Content-Type')).toBe('application/json');
    expect(init.body).toBe('{"a":1}');
  });

  it('토큰이 없으면 Authorization을 붙이지 않는다', async () => {
    const { fetchFn, request } = setup(null, json(200, {}));
    await request('/api/public/content');

    expect(new Headers(sentInit(fetchFn).headers).has('Authorization')).toBe(false);
  });

  it('파일은 FormData 그대로, Content-Type은 브라우저에 맡긴다', async () => {
    const { fetchFn, request } = setup('tok', json(201, { url: 'u' }));
    const form = new FormData();
    form.append('file', new Blob(['x']), 'a.jpg');

    await request('/api/admin/uploads/image', { method: 'POST', formData: form });

    expect(sentInit(fetchFn).body).toBe(form);
    expect(new Headers(sentInit(fetchFn).headers).has('Content-Type')).toBe(false);
  });

  it('204는 undefined', async () => {
    const { request } = setup('tok', new Response(null, { status: 204 }));
    await expect(request('/api/admin/publish/latest')).resolves.toBeUndefined();
  });

  it('서버 오류 본문을 ApiError로 — code·message·칸별 오류', async () => {
    const { request } = setup(
      null,
      json(400, {
        code: 'INVALID_INPUT',
        message: '입력값을 확인해 주세요.',
        status: 400,
        errors: [
          { field: 'username', message: '아이디를 입력해 주세요.' },
          { field: 'username', message: '두 번째' },
          { bad: true },
        ],
      }),
    );

    const error = await request('/api/auth/login').catch((e: unknown) => e);
    expect(error).toBeInstanceOf(ApiError);
    const apiError = error as ApiError;
    expect(apiError.status).toBe(400);
    expect(apiError.code).toBe('INVALID_INPUT');
    expect(apiError.message).toBe('입력값을 확인해 주세요.');
    expect(apiError.fieldMessages()).toEqual({ username: '아이디를 입력해 주세요.' });
  });

  it('토큰을 보냈는데 401이면 토큰을 만료로 지운다', async () => {
    const { store, request } = setup(
      'old',
      json(401, { code: 'UNAUTHORIZED', message: '로그인이 필요합니다.', status: 401 }),
    );

    await expect(request('/api/admin/profile')).rejects.toMatchObject({ code: 'UNAUTHORIZED' });
    expect(store.clear).toHaveBeenCalledWith(true);
  });

  it('로그인 실패(토큰 없이 401)는 지울 것이 없다', async () => {
    const { store, request } = setup(
      null,
      json(401, { code: 'LOGIN_FAILED', message: '아이디 또는 비밀번호가 올바르지 않습니다.' }),
    );

    await expect(request('/api/auth/login')).rejects.toMatchObject({ code: 'LOGIN_FAILED' });
    expect(store.clear).not.toHaveBeenCalled();
  });

  it('서버에 닿지 못하면 NETWORK_ERROR와 깨우기 안내', async () => {
    const { request } = setup(null, new TypeError('Failed to fetch'));

    await expect(request('/api/auth/login')).rejects.toMatchObject({
      code: NETWORK_ERROR,
      status: 0,
      message: expect.stringContaining('최대 1분'),
    });
  });

  it('JSON이 아닌 오류 응답도 상태 코드로 안내', async () => {
    const { request } = setup(null, new Response('<html>Bad Gateway</html>', { status: 502 }));

    await expect(request('/api/x')).rejects.toMatchObject({
      code: 'HTTP_502',
      message: '요청을 처리하지 못했습니다. (502)',
    });
  });
});
