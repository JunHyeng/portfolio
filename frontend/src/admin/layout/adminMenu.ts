/** 관리자 사이드바 메뉴 (시안 v2-11 순서 — 방문 통계는 대시보드 바로 아래) — end: 하위 주소에서는 켜지지 않음 */
export const ADMIN_MENU = [
  { to: '/admin', label: '대시보드', end: true },
  { to: '/admin/stats', label: '방문 통계', end: false },
  { to: '/admin/projects', label: '프로젝트', end: false },
  { to: '/admin/profile', label: '프로필', end: false },
  { to: '/admin/careers', label: '경력·자격증', end: false },
  { to: '/admin/skills', label: '기술 스택', end: false },
  { to: '/admin/links', label: '링크', end: false },
] as const;
