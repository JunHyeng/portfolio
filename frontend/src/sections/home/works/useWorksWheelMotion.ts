import type { RefObject } from 'react';
import { gsap, useGSAP } from '../../../lib/gsap';
import { scrollToY } from '../../../lib/smoothScroll';
import { alignOnFocusEnter, type GoToRef } from './goTo';
import setupScrollList, { SCROLL_PER_CARD } from './setupScrollList';
import setupSwipe from './setupSwipe';
import { cardPose, litFor, wheelOffset } from './wheelItems';

type Options = {
  /** Works 섹션 (pin 대상) */
  scope: RefObject<HTMLElement | null>;
  count: number;
  /** 처음 정면에 둘 카드 (?active 확인용) */
  initialIndex: number;
  /** 정면 카드가 바뀔 때 */
  onIndexChange: (index: number) => void;
  /** 틱 바에서 몇 번째 눈금까지 밝힐지 */
  onLitChange: (lit: number) => void;
  /** 이전·다음 버튼이 부를 "N번 카드로 이동" 함수를 여기에 넣어 준다 (Q-02 키보드) */
  goToRef: GoToRef;
};

/** 소수 인덱스 f에 맞춰 바퀴 위 카드 위치를 잡는다 (휠 중심 기준, docs 3-4 I-04) */
function layoutCards(cards: HTMLElement[], f: number) {
  cards.forEach((card, i) => {
    const k = wheelOffset(i, f, cards.length);
    const pose = cardPose(k);
    gsap.set(card, {
      '--x': pose.x,
      '--y': pose.y,
      '--r': `${pose.rotate}deg`,
      '--s': pose.scale,
      zIndex: 100 - Math.round(Math.abs(k) * 10),
      // 위쪽 호(정면 ±2.5칸)를 벗어난 카드는 숨김
      visibility: Math.abs(k) > 2.5 ? 'hidden' : 'visible',
    });
  });
}

/**
 * I-04 카드 휠 스크롤 회전.
 * - 데스크톱(1025px 이상): 섹션 pin → 스크롤만큼 휠 회전, 멈추면 가장 가까운 카드로 스냅
 * - 모션 축소: pin + 스크롤로 카드 교체는 같지만, 회전 대신 페이드
 * - 1024px 이하 + 마우스(좁힌 데스크톱 창): pin + 세로 스크롤로 가로 목록 이동 (setupScrollList)
 * - 1024px 이하 + 터치: 가로 스와이프, 가운데 카드가 현재 카드 (setupSwipe)
 */
export default function useWorksWheelMotion({
  scope,
  count,
  initialIndex,
  onIndexChange,
  onLitChange,
  goToRef,
}: Options) {
  useGSAP(
    () => {
      const section = scope.current;
      if (!section) return;
      const cards = gsap.utils.toArray<HTMLElement>('[data-wheel-card]', section);
      const track = section.querySelector<HTMLElement>('[data-wheel-track]');
      layoutCards(cards, initialIndex);

      const mm = gsap.matchMedia();
      mm.add(
        // 조건이 하나라도 맞아야 실행되므로 desktop·list를 둘 다 적는다
        {
          desktop: '(min-width: 1025px)',
          list: '(max-width: 1024px)',
          mouse: '(hover: hover) and (pointer: fine)',
          reduce: '(prefers-reduced-motion: reduce)',
        },
        (ctx) => {
          const { desktop, mouse, reduce = false } = ctx.conditions ?? {};
          if (count < 2 || !track) return;
          if (!desktop) {
            const opts = { count, initialIndex, reduce, onIndexChange, onLitChange, goToRef };
            return mouse
              ? setupScrollList(section, track, cards, opts)
              : setupSwipe(section, track, cards, opts);
          }

          const last = count - 1;
          const proxy = { f: 0 };
          let current = 0;
          let fade: gsap.core.Timeline | null = null;

          const tween = gsap.to(proxy, {
            f: last,
            ease: 'none',
            scrollTrigger: {
              trigger: section,
              pin: true,
              start: 'top top',
              end: () => `+=${last * SCROLL_PER_CARD}`,
              scrub: reduce ? true : 0.8,
              // 멈추면 가장 가까운 카드로 (모션 축소면 자동 스크롤 안 함).
              // inertia: false — 이전·다음 버튼의 한 번에 이동을 "빠른 스크롤"로 보고 끝 카드까지 날아가지 않게
              snap: reduce
                ? undefined
                : {
                    snapTo: 1 / last,
                    duration: 0.4,
                    delay: 0.1,
                    ease: 'power2.inOut',
                    inertia: false,
                  },
              invalidateOnRefresh: true,
              onToggle: (self) =>
                gsap.set(cards, { willChange: self.isActive ? 'transform' : 'auto' }),
            },
            onUpdate: () => {
              const f = proxy.f;
              const next = Math.round(f);
              onLitChange(litFor(f, count));
              if (!reduce) layoutCards(cards, f);
              if (next === current) return;
              current = next;
              onIndexChange(next);
              if (reduce && track) {
                // 회전 대신: 사라졌다가 새 배치로 나타남
                fade?.kill();
                fade = gsap
                  .timeline()
                  .to(track, { opacity: 0, duration: 0.2, ease: 'power1.out' })
                  .call(() => layoutCards(cards, next))
                  .to(track, { opacity: 1, duration: 0.3, ease: 'power1.out' });
              }
            },
          });

          // 이전·다음 버튼: 그 카드가 정면인 스크롤 위치로 바로 이동 (scrub이 회전을 부드럽게 이어 줌)
          const goTo = (i: number) => {
            const st = tween.scrollTrigger;
            if (st) scrollToY(st.start + i * SCROLL_PER_CARD);
          };
          goToRef.current = goTo;
          const stopAlign = alignOnFocusEnter(section, () => current, goTo);

          // 개발 확인용 ?active=N → 그 카드가 정면인 스크롤 위치로 이동
          if (initialIndex > 0) {
            const st = tween.scrollTrigger;
            requestAnimationFrame(() => {
              if (st) window.scrollTo(0, st.start + initialIndex * SCROLL_PER_CARD);
            });
          }

          return () => {
            goToRef.current = null;
            stopAlign();
            fade?.kill();
            gsap.set(track, { opacity: 1 });
          };
        },
      );
    },
    { scope, dependencies: [count, initialIndex] },
  );
}
