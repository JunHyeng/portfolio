/** 커서 모양: 평소 / 누를 수 있는 것 위 / VIEW 라벨 */
export type CursorState = 'default' | 'link' | 'view';

/** 누를 수 있는 요소 (커서가 커짐) */
const INTERACTIVE = 'a[href], button, [role="button"], summary, label, input, select, textarea';

/**
 * 마우스 아래 요소로 커서 모양을 정한다 (I-08).
 * 가장 가까운 [data-cursor="view"]가 우선 (예: /projects 줄 = 링크지만 VIEW), 그다음 누를 수 있는 요소.
 * 비활성(disabled·aria-disabled) 버튼은 평소 모양.
 */
export function cursorState(target: Element | null): CursorState {
  if (!target) return 'default';
  if (target.closest('[data-cursor="view"]')) return 'view';
  const hit = target.closest(INTERACTIVE);
  if (!hit) return 'default';
  if (hit.matches(':disabled, [aria-disabled="true"]')) return 'default';
  return 'link';
}
