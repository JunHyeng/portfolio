import { Link } from 'react-router';
import GlassCard from '../../components/ui/GlassCard';
import type { Project } from '../../types/content';
import { pad2, stackPreview, startYear } from './projectText';
import styles from './ProjectList.module.css';

type ProjectRowProps = {
  project: Project;
  /** 목록에서 몇 번째인지 (1부터) */
  number: number;
};

/** /projects 한 줄 — NO | 이름 | 역할 | 기술 | 연도. 줄 전체가 상세 링크. data-preview-index로 호버 이미지(I-11)가 어느 프로젝트인지 안다 */
export default function ProjectRow({ project, number }: ProjectRowProps) {
  const { shown, rest } = stackPreview(project.stack);

  return (
    <li>
      <GlassCard
        as={Link}
        to={`/projects/${project.slug}`}
        className={`${styles.row} ${styles.link}`}
        data-cursor="view"
        data-preview-index={number - 1}
      >
        <span className={styles.no}>{pad2(number)}</span>
        <h2 className={styles.title}>{project.title}</h2>
        <span className={styles.role}>{project.role}</span>
        <ul className={styles.stack} aria-label="기술">
          {shown.map((name) => (
            <li key={name} className={styles.pill}>
              {name}
            </li>
          ))}
          {rest > 0 && (
            <li className={`${styles.pill} ${styles.more}`}>
              {/* +3은 숨기고 "외 3개"로 읽게 (Q-13: li에는 aria-label이 안 먹힘) */}
              <span aria-hidden="true">+{rest}</span>
              <span className="sr-only">외 {rest}개</span>
            </li>
          )}
        </ul>
        <span className={styles.year}>{startYear(project.period)}</span>
      </GlassCard>
    </li>
  );
}

type EmptyRowProps = {
  number: number;
  text: string;
};

/** 빈 자리 줄 (점선, 클릭 불가) */
export function EmptyRow({ number, text }: EmptyRowProps) {
  return (
    <li>
      <GlassCard dashed className={`${styles.row} ${styles.empty}`}>
        <span className={styles.no}>{pad2(number)}</span>
        <p className={styles.emptyText}>{text}</p>
      </GlassCard>
    </li>
  );
}
