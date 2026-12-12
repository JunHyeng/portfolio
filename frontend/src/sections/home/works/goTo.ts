import type { MutableRefObject } from 'react';

/** 지정한 카드(0부터)가 정면에 오도록 스크롤 — 모드(휠·목록·스와이프)마다 다르게 채운다 */
export type GoTo = (index: number) => void;
export type GoToRef = MutableRefObject<GoTo | null>;

/**
 * 키보드로 바깥에서 섹션 안으로 포커스가 들어오면, 브라우저가 그 요소를 보이게 하려고
 * 카드 사이 아무 위치로 스크롤한다 → 스냅이 다른 카드로 옮겨 포커스한 내용이 바뀜.
 * 들어오는 순간의 카드(위에서 오면 첫 카드, 아래에서 돌아오면 마지막 카드) 위치로 바로 맞춘다.
 * 반환값: 정리 함수
 */
export function alignOnFocusEnter(
  section: HTMLElement,
  currentIndex: () => number,
  goTo: GoTo,
): () => void {
  const onFocusIn = (event: FocusEvent) => {
    if (section.contains(event.relatedTarget as Node | null)) return; // 안에서 옮겨 다닐 때는 그대로
    const index = currentIndex(); // 브라우저 스크롤이 반영되기 전 값
    requestAnimationFrame(() => goTo(index));
  };
  section.addEventListener('focusin', onFocusIn);
  return () => section.removeEventListener('focusin', onFocusIn);
}

/**
 * 가로 목록(1024px 이하)에서는 모든 카드에 포커스가 간다. 화면 밖 카드에 포커스가 가면 안 보이므로
 * 포커스 받은 카드가 가운데(정면) 오도록 이동한다. 반환값: 정리 함수
 */
export function followFocusedCard(
  section: HTMLElement,
  cards: HTMLElement[],
  goTo: GoTo,
): () => void {
  const onFocusIn = (event: FocusEvent) => {
    const index = cards.indexOf(event.target as HTMLElement);
    if (index >= 0) goTo(index);
  };
  section.addEventListener('focusin', onFocusIn);
  return () => section.removeEventListener('focusin', onFocusIn);
}
