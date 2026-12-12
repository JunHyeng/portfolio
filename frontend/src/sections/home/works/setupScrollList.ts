import { gsap } from '../../../lib/gsap';
import { scrollToY } from '../../../lib/smoothScroll';
import { alignOnFocusEnter, followFocusedCard, type GoToRef } from './goTo';
import { litFor } from './wheelItems';

/** 카드 1장 넘기는 데 필요한 스크롤 길이(px) — 데스크톱 휠과 같음 */
export const SCROLL_PER_CARD = 500;

type ScrollListOptions = {
  count: number;
  initialIndex: number;
  reduce: boolean;
  onIndexChange: (index: number) => void;
  onLitChange: (lit: number) => void;
  goToRef: GoToRef;
};

/**
 * 마우스로 보는 좁은 창(1024px 이하)의 가로 목록.
 * 섹션을 고정(pin)하고, 세로 스크롤만큼 카드 줄을 옆으로 민다(--list-x).
 * 멈추면 가장 가까운 카드로 스냅, 마지막 카드 다음에는 고정이 풀린다.
 * 반환값: 정리 함수
 */
export default function setupScrollList(
  section: HTMLElement,
  track: HTMLElement,
  cards: HTMLElement[],
  { count, initialIndex, reduce, onIndexChange, onLitChange, goToRef }: ScrollListOptions,
): () => void {
  const last = count - 1;
  // 카드 한 칸 간격 (카드 너비 + gap). offsetLeft는 translate 영향을 받지 않는다
  const step = () => (cards.length > 1 ? cards[1].offsetLeft - cards[0].offsetLeft : 0);
  const proxy = { f: 0 };
  let current = -1;

  const update = () => {
    const f = proxy.f;
    gsap.set(track, { '--list-x': f * step() });
    onLitChange(litFor(f, count));
    const next = Math.round(f);
    if (next === current) return;
    current = next;
    onIndexChange(next);
  };

  const tween = gsap.to(proxy, {
    f: last,
    ease: 'none',
    scrollTrigger: {
      trigger: section,
      pin: true,
      start: 'top top',
      end: () => `+=${last * SCROLL_PER_CARD}`,
      scrub: reduce ? true : 0.6,
      // inertia: false — 버튼으로 한 번에 이동해도 끝까지 날아가지 않고 가장 가까운 카드로
      snap: reduce
        ? undefined
        : { snapTo: 1 / last, duration: 0.4, delay: 0.1, ease: 'power2.inOut', inertia: false },
      invalidateOnRefresh: true,
      // 창 크기가 바뀌면 카드 간격도 다시 맞춤
      onRefresh: update,
    },
    onUpdate: update,
  });
  update();

  // 이전·다음 버튼: 그 카드가 가운데 오는 스크롤 위치로
  const goTo = (i: number) => {
    const st = tween.scrollTrigger;
    if (st) scrollToY(st.start + i * SCROLL_PER_CARD);
  };
  goToRef.current = goTo;
  const stopAlign = alignOnFocusEnter(section, () => Math.max(current, 0), goTo);
  const stopFollow = followFocusedCard(section, cards, goTo);

  // 개발 확인용 ?active=N → 그 카드가 가운데 오는 스크롤 위치로 이동
  if (initialIndex > 0) {
    const st = tween.scrollTrigger;
    requestAnimationFrame(() => {
      if (st) window.scrollTo(0, st.start + initialIndex * SCROLL_PER_CARD);
    });
  }

  return () => {
    goToRef.current = null;
    stopAlign();
    stopFollow();
    gsap.set(track, { '--list-x': 0 });
  };
}
