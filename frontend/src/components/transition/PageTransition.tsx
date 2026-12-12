import { useEffect, useRef, type RefObject } from 'react';
import { useLocation, useNavigate } from 'react-router';
import { gsap, useGSAP } from '../../lib/gsap';
import { holdPage, releasePage } from './pageSignal';
import { transitionTarget } from './transitionTarget';
import styles from './PageTransition.module.css';

type PageTransitionProps = {
  /** 덮는 동안 키보드·클릭을 막을 영역 (RootLayout 전체) */
  contentRef: RefObject<HTMLElement | null>;
};

const COVER = 0.45; // 덮기 — 이 동안만 입력을 막음 (3-10: 0.6초 이내)
const REVEAL = 0.6; // 걷기
const REVEAL_SIGNAL = 0.15; // 걷기 시작 몇 초 뒤 새 페이지 등장 애니메이션 시작
const FALLBACK_MS = 1500; // 주소가 안 바뀌면(드문 경우) 그래도 걷음

/**
 * I-10 페이지 전환 (T7-2) — 사이트 안 링크를 누르면
 * 검은 커튼이 아래에서 올라와 덮고 → 주소 이동(맨 위로·h1 포커스·제목 알림은 그대로) → 위로 걷힘.
 * 링크마다 고치지 않도록 문서 전체 클릭 하나를 캡처 단계에서 본다(React Router Link보다 먼저).
 * 새 탭·같은 페이지 #·외부 링크·뒤로/앞으로 가기는 커튼 없이 브라우저·라우터에 맡긴다.
 * 모션 축소면 이동 없이 짧은 페이드만.
 */
export default function PageTransition({ contentRef }: PageTransitionProps) {
  const curtainRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const navigateRef = useRef(navigate);
  const busyRef = useRef(false);
  /** 덮은 뒤 주소가 바뀌면 부를 걷기 함수 */
  const revealRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    navigateRef.current = navigate;
  }, [navigate]);

  useGSAP(
    (_context, contextSafe) => {
      const curtain = curtainRef.current!;
      const reduceQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
      let fallback = 0;
      gsap.set(curtain, { yPercent: 100 });

      const reveal = contextSafe!(() => {
        revealRef.current = null;
        window.clearTimeout(fallback);
        const reduce = reduceQuery.matches;
        gsap
          .timeline({
            onComplete: () => {
              gsap.set(curtain, { autoAlpha: 0, yPercent: 100 });
              busyRef.current = false;
            },
          })
          .add(releasePage, reduce ? 0 : REVEAL_SIGNAL)
          .to(
            curtain,
            reduce
              ? { autoAlpha: 0, duration: 0.25, ease: 'none' }
              : { yPercent: -100, duration: REVEAL, ease: 'power4.inOut' },
            0,
          );
      });

      const cover = contextSafe!((to: string) => {
        busyRef.current = true;
        holdPage();
        const content = contentRef.current;
        if (content) content.inert = true; // 덮는 동안 키보드·클릭 막기
        const reduce = reduceQuery.matches;

        gsap
          .timeline({
            onComplete: () => {
              // inert를 먼저 풀어야 새 페이지 h1로 포커스가 간다 (useRouteFocus)
              if (content) content.inert = false;
              revealRef.current = reveal;
              fallback = window.setTimeout(reveal, FALLBACK_MS);
              navigateRef.current(to);
            },
          })
          .fromTo(
            curtain,
            reduce ? { autoAlpha: 0, yPercent: 0 } : { autoAlpha: 1, yPercent: 100 },
            reduce
              ? { autoAlpha: 1, duration: 0.2, ease: 'none' }
              : { yPercent: 0, duration: COVER, ease: 'power4.inOut' },
          );
      });

      const onClick = (e: MouseEvent) => {
        const anchor =
          e.target instanceof Element ? e.target.closest<HTMLAnchorElement>('a[href]') : null;
        const to = transitionTarget(
          e,
          anchor && {
            href: anchor.href,
            target: anchor.target,
            hasDownload: anchor.hasAttribute('download'),
          },
          window.location,
        );
        if (!to) return;
        e.preventDefault(); // React Router Link가 바로 이동하지 않게
        if (!busyRef.current) cover(to); // 전환 중 클릭은 무시
      };

      document.addEventListener('click', onClick, true);
      return () => {
        document.removeEventListener('click', onClick, true);
        window.clearTimeout(fallback);
        if (contentRef.current) contentRef.current.inert = false;
        releasePage();
        busyRef.current = false;
        revealRef.current = null;
      };
    },
    { scope: curtainRef },
  );

  // 새 페이지가 그려진 뒤(주소가 바뀐 뒤) 걷기
  useEffect(() => {
    revealRef.current?.();
  }, [pathname]);

  return <div ref={curtainRef} className={styles.curtain} aria-hidden="true" />;
}
