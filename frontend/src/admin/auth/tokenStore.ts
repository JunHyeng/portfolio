/**
 * 관리자 로그인 토큰(JWT) 보관 — sessionStorage.
 * - 탭을 닫으면 사라짐(자동 로그아웃), 새로고침해도 유지
 * - 만료 30초 전부터는 없는 것으로 봄 (요청 도중에 만료되지 않게)
 * - 만료·401로 지워졌으면 로그인 화면에 "다시 로그인" 안내를 한 번 보여 준다
 */

const KEY = 'akin-admin-token';
const EXPIRY_MARGIN_MS = 30_000;

type Saved = { token: string; expiresAt: number };

export type TokenStore = {
  /** 쓸 수 있는 토큰 (없거나 곧 만료면 null) */
  getToken(): string | null;
  /** 만료 시각(ms). 로그인 안 했으면 null */
  getExpiresAt(): number | null;
  save(token: string, expiresInSeconds: number): void;
  /** expired=true: 만료·401로 지움(안내 표시) / false: 직접 로그아웃 */
  clear(expired?: boolean): void;
  /** 만료 안내를 한 번만 꺼낸다 */
  takeExpiredNotice(): boolean;
  /** 로그인 상태가 바뀌면 알림 — 해제 함수를 돌려준다 */
  subscribe(listener: () => void): () => void;
};

export function createTokenStore(
  getStorage: () => Storage | null,
  now: () => number = Date.now,
): TokenStore {
  const listeners = new Set<() => void>();
  let expiredNotice = false;

  const notify = () => listeners.forEach((listener) => listener());

  const read = (): Saved | null => {
    const raw = getStorage()?.getItem(KEY);
    if (!raw) return null;
    try {
      const saved = JSON.parse(raw) as Partial<Saved>;
      if (typeof saved.token === 'string' && typeof saved.expiresAt === 'number') {
        return { token: saved.token, expiresAt: saved.expiresAt };
      }
    } catch {
      // 깨진 값 — 없는 것으로 본다
    }
    return null;
  };

  const store: TokenStore = {
    getToken() {
      const saved = read();
      if (!saved) return null;
      if (saved.expiresAt - EXPIRY_MARGIN_MS <= now()) {
        store.clear(true);
        return null;
      }
      return saved.token;
    },
    getExpiresAt() {
      return store.getToken() === null ? null : (read()?.expiresAt ?? null);
    },
    save(token, expiresInSeconds) {
      const saved: Saved = { token, expiresAt: now() + expiresInSeconds * 1000 };
      getStorage()?.setItem(KEY, JSON.stringify(saved));
      expiredNotice = false;
      notify();
    },
    clear(expired = false) {
      const had = getStorage()?.getItem(KEY) != null;
      getStorage()?.removeItem(KEY);
      if (expired && had) expiredNotice = true;
      if (had) notify();
    },
    takeExpiredNotice() {
      const value = expiredNotice;
      expiredNotice = false;
      return value;
    },
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
  return store;
}

/** 앱 전체가 쓰는 하나 (브라우저 밖·저장소를 못 쓰는 환경이면 저장 안 함) */
export const tokenStore = createTokenStore(() => {
  try {
    return typeof window === 'undefined' ? null : window.sessionStorage;
  } catch {
    return null;
  }
});
