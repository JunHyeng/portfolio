import { Navigate, Outlet, useLocation } from 'react-router';
import useAuth from './useAuth';

export const LOGIN_PATH = '/admin/login';

/** 로그인 후 돌아갈 주소를 로그인 화면에 넘길 때 쓰는 모양 */
export type LoginLocationState = { from?: string };

/** 토큰이 없으면(또는 만료되면) 로그인 화면으로 — 로그인하면 원래 보던 주소로 돌아온다 */
export default function RequireAuth() {
  const { isLoggedIn } = useAuth();
  const location = useLocation();

  if (!isLoggedIn) {
    const state: LoginLocationState = { from: location.pathname + location.search };
    return <Navigate to={LOGIN_PATH} replace state={state} />;
  }
  return <Outlet />;
}
