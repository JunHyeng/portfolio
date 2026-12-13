import { useEffect, useRef, useState } from 'react';
import type { Skill } from '../../types/content';
import { isMarqueePaused, type MarqueeChoice } from './marqueePause';
import styles from './SkillsMarquee.module.css';
import useMarqueeMotion from './useMarqueeMotion';

type SkillsMarqueeProps = {
  skills: Skill[];
};

type RowProps = {
  names: string[];
  /** 두 번째 줄: 이탤릭 세리프 + 흐린 색, 반대 방향으로 흐름 */
  alt?: boolean;
  /** 스크린 리더에는 첫 줄만 읽히게 */
  hidden?: boolean;
};

/** 띠 한 줄. 무한 흐름을 위해 같은 목록을 2벌 이어 붙인다 (두 번째 벌은 화면용) */
function MarqueeRow({ names, alt = false, hidden = false }: RowProps) {
  const list = (copy: number) => (
    <ul className={styles.list} aria-hidden={hidden || copy > 0 || undefined}>
      {names.map((name) => (
        <li key={name} className={styles.item}>
          {name}
          <span className={styles.sep} aria-hidden="true">
            ✦
          </span>
        </li>
      ))}
    </ul>
  );

  return (
    <div className={`${styles.row} ${alt ? styles.alt : ''}`} data-marquee-row>
      <div className={styles.track} data-marquee-track>
        {list(0)}
        {list(1)}
      </div>
    </div>
  );
}

/**
 * 메인 Skills — 기술 이름이 가로로 흐르는 띠 2줄 (I-07, 움직임은 useMarqueeMotion).
 * Q-03: 띠에 마우스를 올리거나 키보드 포커스가 들어오면 멈추고, 라벨 옆 Pause/Play 버튼으로 멈춤·재생.
 * 모션 축소면 띠가 원래 멈춰 있으니 버튼은 CSS로 숨긴다.
 */
export default function SkillsMarquee({ skills }: SkillsMarqueeProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const [hover, setHover] = useState(false);
  const [focus, setFocus] = useState(false);
  const [choice, setChoice] = useState<MarqueeChoice>(null);
  const paused = isMarqueePaused({ hover, focus, choice });

  // 매 프레임 읽는 값이라 ref로 넘긴다 (다시 그리지 않아도 바로 반영)
  const pausedRef = useRef(paused);
  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);
  useMarqueeMotion(sectionRef, pausedRef);

  const names = skills.map((skill) => skill.name);

  return (
    <section
      ref={sectionRef}
      className={styles.skills}
      aria-labelledby="skills-label"
      onFocus={() => setFocus(true)}
      onBlur={(event) => {
        if (sectionRef.current?.contains(event.relatedTarget as Node | null)) return;
        setFocus(false);
        // 포커스 중에 고른 "재생"은 포커스가 나가면 원래대로 (다음에 들어오면 다시 멈춤)
        setChoice((prev) => (prev === 'playing' ? null : prev));
      }}
    >
      <div className={styles.head}>
        <h2 id="skills-label" className={styles.label}>
          (SKILLS)
        </h2>
        <button
          type="button"
          className={styles.toggle}
          onClick={() => setChoice(paused ? 'playing' : 'paused')}
        >
          <span className={styles.icon} aria-hidden="true">
            {paused ? '▶' : '❚❚'}
          </span>
          {paused ? 'Play' : 'Pause'}
          <span className="sr-only">
            {paused ? ' — 기술 이름 띠 다시 흐르기' : ' — 기술 이름 띠 멈추기'}
          </span>
        </button>
      </div>
      <div onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)}>
        <MarqueeRow names={names} />
        <MarqueeRow names={[...names].reverse()} alt hidden />
      </div>
    </section>
  );
}
