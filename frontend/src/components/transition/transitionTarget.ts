/** 클릭 정보 중 판단에 필요한 것만 (테스트하기 쉽게) */
export type ClickInfo = {
  button: number;
  defaultPrevented: boolean;
  metaKey: boolean;
  ctrlKey: boolean;
  shiftKey: boolean;
  altKey: boolean;
};

/** 링크 정보 중 판단에 필요한 것만 */
export type AnchorInfo = {
  href: string; // 절대 주소 (a.href)
  target: string;
  hasDownload: boolean;
};

/**
 * 이 클릭을 커튼 전환(I-10)으로 처리할지 — 처리하면 이동할 주소("/about?x#y"), 아니면 null.
 * 브라우저에 맡기는 경우: 왼쪽 버튼이 아님·수정 키(새 탭 등)·이미 처리됨·새 창·다운로드·
 * 다른 사이트(메일 포함)·같은 페이지 안 이동(#만 다름)·관리자 화면
 */
export function transitionTarget(
  click: ClickInfo,
  anchor: AnchorInfo | null,
  current: { origin: string; pathname: string },
): string | null {
  if (!anchor) return null;
  if (click.button !== 0 || click.defaultPrevented) return null;
  if (click.metaKey || click.ctrlKey || click.shiftKey || click.altKey) return null;
  if ((anchor.target && anchor.target !== '_self') || anchor.hasDownload) return null;

  let url: URL;
  try {
    url = new URL(anchor.href);
  } catch {
    return null;
  }
  if (url.origin !== current.origin) return null;
  if (url.pathname === current.pathname) return null;
  if (url.pathname === '/admin' || url.pathname.startsWith('/admin/')) return null;
  return url.pathname + url.search + url.hash;
}
