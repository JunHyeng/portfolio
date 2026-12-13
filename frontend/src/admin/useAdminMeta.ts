import { useEffect } from 'react';

/** 관리자 탭 제목 끝 */
export const ADMIN_SITE_NAME = 'Akin Admin';

/** 관리자 페이지 탭 제목 — "로그인 — Akin Admin" (3-10: 주소마다 title) */
export default function useAdminMeta(title: string) {
  useEffect(() => {
    document.title = `${title} — ${ADMIN_SITE_NAME}`;
  }, [title]);
}

/**
 * 관리자 화면 전체를 검색 엔진에서 빼기 (3-10: 관리자는 noindex).
 * AdminApp이 떠 있는 동안만 <meta name="robots" content="noindex, nofollow">를 둔다.
 */
export function useNoIndex() {
  useEffect(() => {
    const tag = document.createElement('meta');
    tag.name = 'robots';
    tag.content = 'noindex, nofollow';
    document.head.append(tag);
    return () => tag.remove();
  }, []);
}
