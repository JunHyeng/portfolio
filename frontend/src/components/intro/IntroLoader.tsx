import { useEffect, useRef } from 'react';
import { gsap, useGSAP } from '../../lib/gsap';
import styles from './IntroLoader.module.css';
import { markIntroSeen, sessionStore } from './introGate';
import { releaseIntro } from './introSignal';

/** 막이 열리기 시작하고 몇 초 뒤에 Hero 리빌을 시작할지 (열림 1초 중) */
const HERO_CUE = 0.55;

/** 누르면 인트로를 건너뛰는 키 */
const SKIP_KEYS = new Set(['Escape', 'Enter', ' ']);
/** 인트로 동안 뒤 페이지가 스크롤되지 않게 막는 키 */
const SCROLL_KEYS = new Set(['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End']);

/** 아직 막이 열리기 전이면 바로 여는 단계로 */
function skipToOpen(tl: gsap.core.Timeline | null) {
  if (tl && tl.time() < tl.labels.open) tl.seek('open');
}

type IntroLoaderProps = {
  /** 커튼이 다 열린 뒤 한 번 호출 — 부모가 로더를 없앤다 */
  onComplete: () => void;
};

// 문구를 글자 단위 span으로 나눈다 (공백은 줄바꿈 없는 공백으로)
function Chars({ text, className }: { text: string; className: string }) {
  return (
    <span className={className}>
      {[...text].map((char, i) => (
        <span key={i} className={styles.char} data-intro-char>
          {char === ' ' ? ' ' : char}
        </span>
      ))}
    </span>
  );
}

function Phrase() {
  return (
    <p className={styles.phrase}>
      <span className={styles.mask}>
        <Chars text="Akin's" className={styles.serif} />
        <Chars text=" Portfolio" className={styles.sans} />
      </span>
    </p>
  );
}

/**
 * I-02 인트로 커튼 — 1-7 인터랙션 기획 "I-02 상세" 수치 그대로.
 * 문구 글자 등장(0.7초, 간격 0.035) → 0.45초 정지 → 보라 세로선(0.35초)
 * → 좌우 막이 문구째 반으로 갈라지며 열림(1초, power4.inOut).
 * 막마다 화면 전체 폭 레이어에 같은 문구를 넣어, 각 막이 자기 절반만 보여 준다.
 * 클릭이나 Esc·Enter·Space로 바로 열리는 단계로 건너뛴다. 인트로 동안 뒤 페이지는 inert.
 * 보여 줄지(세션당 1회·모션 축소)는 부모가 정한다.
 */
export default function IntroLoader({ onComplete }: IntroLoaderProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const timelineRef = useRef<gsap.core.Timeline | null>(null);
  const onCompleteRef = useRef(onComplete);
  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  useGSAP(
    () => {
      const root = rootRef.current!;
      const [leftChars, rightChars] = [
        root.querySelectorAll(`.${styles.left} [data-intro-char]`),
        root.querySelectorAll(`.${styles.right} [data-intro-char]`),
      ];
      const charsIn = { yPercent: 110, duration: 0.7, stagger: 0.035, ease: 'power3.out' };

      const tl = gsap.timeline({ onComplete: () => onCompleteRef.current() });
      tl.from(leftChars, charsIn, 0)
        .from(rightChars, charsIn, 0)
        .to({}, { duration: 0.45 }) // 정지
        .fromTo(
          `.${styles.line}`,
          { scaleY: 0 },
          { scaleY: 1, duration: 0.35, ease: 'power3.inOut' },
        )
        .addLabel('open')
        .to(`.${styles.line}`, { opacity: 0, duration: 0.25, ease: 'none' }, 'open')
        .to(`.${styles.left}`, { xPercent: -100, duration: 1, ease: 'power4.inOut' }, 'open')
        .to(`.${styles.right}`, { xPercent: 100, duration: 1, ease: 'power4.inOut' }, 'open')
        // 막이 반쯤 넘게 열렸을 때 Hero 리빌(I-03) 시작 신호
        .call(releaseIntro, [], `open+=${HERO_CUE}`);

      timelineRef.current = tl;
    },
    { scope: rootRef },
  );

  // 나타나자마자 본 것으로 기록 — 인트로 중 새로고침해도 다시 나오지 않게
  useEffect(() => {
    markIntroSeen(sessionStore());
  }, []);

  // 인트로 동안 뒤 페이지가 스크롤되지 않게 (Lenis까지 이벤트가 가지 않도록 여기서 막음)
  useEffect(() => {
    const root = rootRef.current!;
    const block = (event: Event) => {
      event.preventDefault();
      event.stopPropagation();
    };
    root.addEventListener('wheel', block, { passive: false });
    root.addEventListener('touchmove', block, { passive: false });
    return () => {
      root.removeEventListener('wheel', block);
      root.removeEventListener('touchmove', block);
    };
  }, []);

  // 인트로 동안 막 뒤의 페이지(헤더·본문·푸터·건너뛰기 링크)를 inert로 — Tab이 가려진 링크로 가지 않게 (Q-01)
  useEffect(() => {
    const root = rootRef.current!;
    const behind = [...(root.parentElement?.children ?? [])].filter((el) => el !== root);
    behind.forEach((el) => el.setAttribute('inert', ''));
    return () => behind.forEach((el) => el.removeAttribute('inert'));
  }, []);

  // 키보드로 건너뛰기: Esc·Enter·Space → 바로 여는 단계로. 스크롤 키는 인트로 동안 막음 (Q-01)
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (SKIP_KEYS.has(event.key)) {
        event.preventDefault();
        skipToOpen(timelineRef.current);
      } else if (SCROLL_KEYS.has(event.key)) {
        event.preventDefault();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  // 클릭 → 아직 열리기 전이면 바로 여는 단계로
  const skip = () => skipToOpen(timelineRef.current);

  return (
    <div ref={rootRef} className={styles.root} onClick={skip} aria-hidden="true" data-intro-loader>
      <div className={`${styles.panel} ${styles.left}`}>
        <div className={styles.layer}>
          <Phrase />
        </div>
      </div>
      <div className={`${styles.panel} ${styles.right}`}>
        <div className={styles.layer}>
          <Phrase />
        </div>
      </div>
      <span className={styles.line} />
    </div>
  );
}
