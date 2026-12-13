import { useCallback, useEffect, useRef } from 'react';

/**
 * "다음에 그린 뒤 여기로 포커스" — 요소 또는 카드 id(그 카드의 [수정] 버튼).
 * 새로 생긴 카드처럼 아직 그려지지 않은 곳도, 그려지는 순간 포커스한다 (EntrySection).
 */
export default function useFocusNext() {
  const editButtons = useRef(new Map<number, HTMLButtonElement>());
  const focusNext = useRef<HTMLElement | number | null>(null);

  useEffect(() => {
    const next = focusNext.current;
    if (next === null) return;
    const node = typeof next === 'number' ? editButtons.current.get(next) : next;
    if (node) {
      focusNext.current = null;
      node.focus();
    }
  });

  /** 카드의 [수정] 버튼 등록 */
  const registerEdit = useCallback(
    (id: number) => (node: HTMLButtonElement | null) => {
      if (node) editButtons.current.set(id, node);
      else editButtons.current.delete(id);
    },
    [],
  );

  /** 다음에 그린 뒤 포커스할 곳 */
  const focusLater = useCallback((target: HTMLElement | number | null) => {
    focusNext.current = target;
  }, []);

  return { focusLater, registerEdit };
}
