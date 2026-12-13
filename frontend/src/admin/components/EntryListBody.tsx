import type { UseQueryResult } from '@tanstack/react-query';
import type { ReactNode } from 'react';
import styles from './EntrySection.module.css';

type Props = {
  query: UseQueryResult<unknown[]>;
  /** 비어 있을 때 문장 */
  emptyText: string;
  /** 보이는 항목이 없는지 (일부만 보일 때) — 없으면 받은 목록이 비었는지 */
  empty?: boolean;
  /** 받은 목록이 있을 때 */
  children: ReactNode;
};

/** 목록 자리 — 불러오는 중 / 오류 + 다시 시도 / 비어 있음 / 목록 */
export default function EntryListBody({ query, emptyText, empty, children }: Props) {
  if (query.isPending) return <p className={styles.message}>불러오는 중…</p>;
  if (query.isError) {
    return (
      <div className={styles.message} role="alert">
        <p>{query.error.message}</p>
        <button className={styles.retry} type="button" onClick={() => query.refetch()}>
          다시 시도
        </button>
      </div>
    );
  }
  if (empty ?? query.data.length === 0) return <p className={styles.message}>{emptyText}</p>;
  return <>{children}</>;
}
