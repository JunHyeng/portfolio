import type { Skill } from '../../types/content';
import styles from './SkillsMarquee.module.css';

type SkillsMarqueeProps = {
  skills: Skill[];
};

type RowProps = {
  names: string[];
  /** 두 번째 줄: 이탤릭 세리프 + 흐린 색, 반대 방향(T5-2) */
  alt?: boolean;
  /** 스크린 리더에는 첫 줄만 읽히게 */
  hidden?: boolean;
};

/** 띠 한 줄. 무한 흐름(T5-2)을 위해 같은 목록을 2벌 이어 붙인다 (두 번째 벌은 화면용) */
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

/** 메인 Skills — 기술 이름이 가로로 흐르는 띠 2줄. 지금은 정지 상태 (움직임 I-07은 T5-2) */
export default function SkillsMarquee({ skills }: SkillsMarqueeProps) {
  const names = skills.map((skill) => skill.name);

  return (
    <section className={styles.skills} aria-labelledby="skills-label">
      <h2 id="skills-label" className={styles.label}>
        (SKILLS)
      </h2>
      <MarqueeRow names={names} />
      <MarqueeRow names={[...names].reverse()} alt hidden />
    </section>
  );
}
