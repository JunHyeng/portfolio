import { useRef } from 'react';
import { whenPageVisible } from '../transition/pageSignal';
import { gsap, ScrollTrigger, useGSAP } from '../../lib/gsap';
import styles from './SplitHeading.module.css';

type SplitHeadingProps = {
  /** 바깥 태그 (기본 h2). Hero처럼 h1 안의 한 줄이면 'span' */
  as?: 'h1' | 'h2' | 'h3' | 'p' | 'span';
  text: string;
  /** 이 단어들은 이탤릭 세리프(<em>)로 */
  italicWords?: string[];
  className?: string;
  /** 리빌 시작을 몇 초 늦출지 (여러 줄을 차례로 올릴 때) */
  delay?: number;
};

/**
 * I-03 텍스트 리빌 — 글자가 단어 마스크 아래에서 올라온다.
 * 글자 나누기는 React가 직접 한다(SplitText 대신): 글꼴이 늦게 와도 다시 나눌 필요가 없다.
 * 인트로 커튼·전환 커튼 신호(whenPageVisible)를 기다린 뒤, 화면 85% 지점에 들어오면 한 번 재생. 모션 축소면 페이드만.
 * 화면 읽기 프로그램에는 숨긴 원문 한 줄만 읽힌다.
 */
export default function SplitHeading({
  as: Tag = 'h2',
  text,
  italicWords = [],
  className,
  delay = 0,
}: SplitHeadingProps) {
  const visualRef = useRef<HTMLSpanElement>(null);

  useGSAP(
    (_context, contextSafe) => {
      const visual = visualRef.current!;
      const chars = visual.querySelectorAll('[data-split-char]');
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      // 멈춘 채 만들어 두면 첫 그림 전에 바로 숨긴다 (useGSAP은 화면을 그리기 전에 실행).
      // from() 대신 fromTo(): 끝값을 지금 값에서 읽지 않는다. 개발 모드(StrictMode)에서 두 번 만들어질 때
      // delay가 있는 줄은 숨긴 상태(0)가 남아 from()이 0 → 0으로 끝나 안 보이는 버그가 있었음 (2026-12-12)
      const tl = gsap.timeline({ paused: true });
      if (reduce) tl.fromTo(visual, { opacity: 0 }, { opacity: 1, duration: 0.6 }, delay);
      else tl.fromTo(chars, { yPercent: 110 }, { yPercent: 0, stagger: 0.03 }, delay);

      // 인트로가 열리고 전환 커튼이 걷힌 뒤에야 스크롤 감지를 시작 → 화면 85% 지점에 들어오면 한 번 재생
      const watch = contextSafe!(() => {
        ScrollTrigger.create({
          trigger: visual,
          start: 'top 85%',
          once: true,
          onEnter: () => tl.play(),
        });
      });

      return whenPageVisible(watch);
    },
    { scope: visualRef, dependencies: [text] },
  );

  const words = text.split(' ');

  return (
    <Tag className={className}>
      <span className={styles.srOnly}>{text}</span>
      <span ref={visualRef} className={styles.visual} aria-hidden="true">
        {words.map((word, wi) => {
          const chars = [...word].map((char, ci) => (
            <span key={ci} className={styles.char} data-split-char>
              {char}
            </span>
          ));
          return (
            <span key={wi}>
              {wi > 0 && ' '}
              <span className={styles.mask}>
                {italicWords.includes(word) ? <em>{chars}</em> : chars}
              </span>
            </span>
          );
        })}
      </span>
    </Tag>
  );
}
