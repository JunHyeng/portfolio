import { Link } from 'react-router';
import GlassCard from '../../../components/ui/GlassCard';
import type { WheelItem } from './wheelItems';
import styles from './WorksInfoPanel.module.css';

type WorksInfoPanelProps = {
  item: WheelItem;
  /** 0부터 세는 순서 → (01) 로 표시 */
  index: number;
};

/** 왼쪽 글래스 정보 패널 (줄 단위 리빌 교체는 T4-2) */
export default function WorksInfoPanel({ item, index }: WorksInfoPanelProps) {
  const number = String(index + 1).padStart(2, '0');
  const project = item.kind === 'project' ? item.project : null;

  return (
    <GlassCard radius="var(--radius-card-lg)" className={styles.panel}>
      <p className={styles.meta}>
        <span className={styles.number}>({number})</span>
        <span className={styles.line} aria-hidden="true" />
        <span>{project ? project.stack.slice(0, 2).join(' · ') : 'NEXT PROJECT'}</span>
      </p>

      <h2 className={styles.title}>{project ? project.title : 'Coming soon'}</h2>
      <p className={styles.desc}>
        {project ? project.summary : '다음 프로젝트를 준비하고 있습니다.'}
      </p>

      {project && (
        <ul className={styles.chips}>
          {project.stack.slice(0, 3).map((name) => (
            <GlassCard as="li" key={name} radius="var(--radius-pill)" className={styles.chip}>
              {name}
            </GlassCard>
          ))}
        </ul>
      )}

      {project && (
        <Link to={`/projects/${project.slug}`} className={styles.button}>
          VIEW PROJECT →
        </Link>
      )}
    </GlassCard>
  );
}
