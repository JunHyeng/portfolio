import { litFor } from './wheelItems';

type SwipeOptions = {
  count: number;
  initialIndex: number;
  onIndexChange: (index: number) => void;
  onLitChange: (lit: number) => void;
};

/**
 * 태블릿·모바일 가로 스와이프 (I-04 모바일).
 * 넘기기·스냅은 브라우저 기본 가로 스크롤 + CSS scroll-snap이 하고,
 * 여기서는 가운데 온 카드를 찾아 패널·진행 표시에 알려 주기만 한다.
 * 반환값: 정리 함수
 */
export default function setupSwipe(
  track: HTMLElement,
  cards: HTMLElement[],
  { count, initialIndex, onIndexChange, onLitChange }: SwipeOptions,
): () => void {
  const last = count - 1;
  // 카드 한 칸 간격 (카드 너비 + gap). 화면 크기가 바뀌어도 맞도록 매번 잰다
  const step = () => (cards.length > 1 ? cards[1].offsetLeft - cards[0].offsetLeft : 1) || 1;

  let current = -1;
  const update = () => {
    const f = Math.min(Math.max(track.scrollLeft / step(), 0), last);
    onLitChange(litFor(f, count));
    const next = Math.round(f);
    if (next === current) return;
    current = next;
    onIndexChange(next);
  };

  // 개발 확인용 ?active=N → 그 카드가 가운데 오게
  if (initialIndex > 0) track.scrollLeft = initialIndex * step();
  update();

  track.addEventListener('scroll', update, { passive: true });
  return () => track.removeEventListener('scroll', update);
}
