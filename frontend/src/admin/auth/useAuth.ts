import { useCallback, useEffect, useSyncExternalStore } from 'react';
import { login as loginRequest } from '../api/auth';
import { markAdminBrowser } from '../../lib/track';
import { tokenStore } from './tokenStore';

/**
 * 로그인 상태 — tokenStore를 그대로 구독한다 (Context 없이도 모든 화면이 같은 값을 봄).
 * 토큰이 만료되는 순간 자동으로 로그아웃되도록 타이머를 건다.
 */
export default function useAuth() {
  const expiresAt = useSyncExternalStore(tokenStore.subscribe, tokenStore.getExpiresAt, () => null);
  const isLoggedIn = expiresAt !== null;

  useEffect(() => {
    if (expiresAt === null) return;
    // 만료 30초 전부터 tokenStore가 null을 주므로, 그때 한 번 더 읽어 상태를 바꾼다
    const delay = Math.max(0, expiresAt - 30_000 - Date.now()) + 50;
    const timer = window.setTimeout(() => tokenStore.getToken(), Math.min(delay, 2_147_483_647));
    return () => window.clearTimeout(timer);
  }, [expiresAt]);

  const login = useCallback(async (username: string, password: string) => {
    const result = await loginRequest(username, password);
    tokenStore.save(result.accessToken, result.expiresIn);
    // 관리자 브라우저 — 이 브라우저로 사이트를 봐도 방문 기록을 보내지 않음 (TA-4, 3-10 6장)
    markAdminBrowser();
  }, []);

  const logout = useCallback(() => tokenStore.clear(false), []);

  return { isLoggedIn, login, logout };
}
