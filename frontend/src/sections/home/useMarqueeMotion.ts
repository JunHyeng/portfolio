import type { RefObject } from 'react';
import { gsap, ScrollTrigger, useGSAP } from '../../lib/gsap';

/** 띠가 흐르는 속도 (px/초) */
const SPEED = 70;
/** 방향이 바뀔 때 속도가 0을 지나 반대로 바뀌는 데 걸리는 시간 느낌 (ms, 클수록 천천히) */
const TURN_MS = 350;
/** 두 번째 줄 시작 위치 — 첫 줄과 엇갈려 보이게 (track 폭 기준 %) */
const ALT_START = -12;

/**
 * I-07 스킬 마퀴 — 줄마다 목록 2벌이 든 track을 xPercent 0 ~ -50 사이에서 돌린다(-50이면 한 바퀴).
 * 첫 줄은 왼쪽, 둘째 줄은 오른쪽으로 흐르고, 위로 스크롤하면 둘 다 반대로 바뀐다.
 * timeScale 부호를 바꾸는 대신 매 프레임 위치를 더해 감싼다(wrap):
 * 무한 반복 tween은 거꾸로 돌리면 시작점에서 멈추기 때문.
 * 섹션이 화면에 있을 때만 돌고, 모션 축소면 CSS 정지 배치 그대로 둔다.
 * pausedRef가 true면(마우스 올림·포커스·멈춤 버튼, Q-03) 속도를 0.35초 느낌으로 줄여 그 자리에 멈춘다.
 */
export default function useMarqueeMotion(
  sectionRef: RefObject<HTMLElement | null>,
  pausedRef: RefObject<boolean>,
) {
  useGSAP(
    () => {
      const section = sectionRef.current!;
      const tracks = [...section.querySelectorAll<HTMLElement>('[data-marquee-track]')];
      const mm = gsap.matchMedia();

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const wrap = gsap.utils.wrap(-50, 0);
        const setters = tracks.map((track) => gsap.quickSetter(track, 'xPercent'));
        gsap.set(tracks, { x: 0 }); // CSS의 정지용 translateX를 지우고 xPercent만 쓴다

        let widths = tracks.map((track) => track.offsetWidth);
        let target = 1; // 1: 아래로 스크롤 중, -1: 위로
        let dir = 1; // target을 부드럽게 따라가는 실제 방향(-1 ~ 1)
        let travel = 0; // 지금까지 흐른 거리 (px)
        let pace = 1; // 멈춤(0) ~ 흐름(1), pausedRef를 부드럽게 따라감

        const tick = (_time: number, deltaMs: number) => {
          const ease = Math.min(1, deltaMs / TURN_MS);
          const paused = pausedRef.current;
          dir += (target - dir) * ease;
          pace += ((paused ? 0 : 1) - pace) * ease;
          if (paused && pace < 0.05) pace = 0; // 약 1초 안에 완전히 멈춤
          travel += dir * pace * SPEED * (deltaMs / 1000);
          setters.forEach((set, i) => {
            const moved = (travel / widths[i]) * 100;
            // 짝수 줄은 왼쪽(-), 홀수 줄은 오른쪽(+)으로
            set(i % 2 === 0 ? wrap(-moved) : wrap(ALT_START + moved));
          });
        };
        tick(0, 0); // 첫 그림부터 정확한 위치

        let running = false;
        const run = (on: boolean) => {
          if (on === running) return;
          running = on;
          if (on) gsap.ticker.add(tick);
          else gsap.ticker.remove(tick);
        };

        ScrollTrigger.create({
          trigger: section,
          start: 'top bottom',
          end: 'bottom top',
          onToggle: (self) => run(self.isActive),
          onUpdate: (self) => {
            target = self.direction;
          },
          onRefresh: (self) => {
            widths = tracks.map((track) => track.offsetWidth); // 화면 폭·글꼴이 바뀌면 다시 잼
            run(self.isActive);
          },
        });

        return () => run(false);
      });

      return () => mm.revert();
    },
    { scope: sectionRef },
  );
}
