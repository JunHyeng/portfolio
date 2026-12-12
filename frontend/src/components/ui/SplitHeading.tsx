import { useRef } from 'react';
import { whenIntroReleased } from '../intro/introSignal';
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
 * 인트로 커튼 신호를 기다린 뒤, 화면 85% 지점에 들어오면 한 번 재생. 모션 축소면 페이드만.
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

      // 멈춘 채 만들어 두면 from()이 첫 그림 전에 바로 숨긴다 (useGSAP은 화면을 그리기 전에 실행)
      const tl = gsap.timeline({ paused: true });
      if (reduce) tl.from(visual, { opacity: 0, duration: 0.6 }, delay);
      else tl.from(chars, { yPercent: 110, stagger: 0.03 }, delay);

      // 인트로 신호가 온 뒤에야 스크롤 감지를 시작 → 화면 85% 지점에 들어오면 한 번 재생
      const watch = contextSafe!(() => {
        ScrollTrigger.create({
          trigger: visual,
          start: 'top 85%',
          once: true,
          onEnter: () => tl.play(),
        });
      });

      return whenIntroReleased(watch);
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
