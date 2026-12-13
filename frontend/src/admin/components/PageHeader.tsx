import type { ReactNode } from 'react';
import { Link } from 'react-router';
import styles from './PageHeader.module.css';

type Props = {
  title: string;
  /** 오른쪽 버튼들 (예: PublishButton, PageHeaderLink) */
  children?: ReactNode;
};

/** 관리자 화면 제목 줄 — 왼쪽 h1, 오른쪽 버튼 (대시보드·프로젝트 공통, 시안 v2) */
export default function PageHeader({ title, children }: Props) {
  return (
    <div className={styles.header}>
      <h1 className={styles.title}>{title}</h1>
      {children && <div className={styles.actions}>{children}</div>}
    </div>
  );
}

/** 제목 줄의 보조 버튼 모양 링크 (예: [+ 새 프로젝트]) */
export function PageHeaderLink({ to, children }: { to: string; children: ReactNode }) {
  return (
    <Link className={styles.secondary} to={to}>
      {children}
    </Link>
  );
}
