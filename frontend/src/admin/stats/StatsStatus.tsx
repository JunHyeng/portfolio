import type { UseQueryResult } from '@tanstack/react-query';
import GlassCard from '../../components/ui/GlassCard';
import type { Stats } from '../api/stats';
import { koreanRange } from './statsMath';
import styles from './StatsStatus.module.css';

/**
 * 통계 불러오기 상태 (3-10 6장) — 다 받으면 role="status"로 "12월 1일~30일 통계를 불러왔습니다",
 * 실패하면 role="alert" + [다시 시도]. status 칸은 항상 화면에 있어야 바뀐 글이 읽힌다.
 */
export default function StatsStatus({ query }: { query: UseQueryResult<Stats> }) {
  const done = query.data && !query.isPlaceholderData && !query.isFetching;
  return (
    <>
      <p className="sr-only" role="status">
        {query.isFetching && '통계를 불러오는 중…'}
        {done && `${koreanRange(query.data)} 통계를 불러왔습니다.`}
      </p>
      {query.isError && (
        <GlassCard className={styles.error} role="alert">
          <p>통계를 불러오지 못했어요. 서버가 깨어나는 중이면 잠시 뒤 다시 시도해 주세요.</p>
          <button type="button" className={styles.retry} onClick={() => query.refetch()}>
            다시 시도
          </button>
        </GlassCard>
      )}
    </>
  );
}
