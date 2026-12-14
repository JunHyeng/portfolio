import type { StatsRef } from '../api/stats';
import { isRecent, pageList } from './statsLabels';
import { formatCount, relativeDateTime } from './statsMath';
import styles from './RefTable.module.css';

type Props = {
  refs: StatsRef[];
  titles: Map<string, string>;
  today: string;
  /** 대시보드 요약: 처음 방문·조회 칸을 빼고 몇 줄만 */
  compact?: boolean;
  limit?: number;
};

/** 회사 링크(ref) 표 (시안 v2-11 "회사 링크 최근 방문", v2-12 "회사 링크") */
export default function RefTable({ refs, titles, today, compact = false, limit }: Props) {
  if (refs.length === 0) {
    return <p className={styles.empty}>이 기간에 회사 링크로 들어온 방문이 없습니다.</p>;
  }
  const now = new Date();
  const nowTime = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
  const rows = compact
    ? [...refs].sort((a, b) => b.lastViewedAt.localeCompare(a.lastViewedAt)).slice(0, limit)
    : refs;

  return (
    <div className={styles.scroll}>
      <table className={styles.table}>
        <caption className="sr-only">
          회사 링크별{' '}
          {compact ? '마지막 방문·방문·본 페이지' : '처음·마지막 방문, 방문·조회 수, 본 페이지'}
        </caption>
        <thead>
          <tr>
            <th scope="col">회사 (ref)</th>
            {!compact && <th scope="col">처음 방문</th>}
            <th scope="col">마지막 방문</th>
            <th scope="col" className={styles.num}>
              방문
            </th>
            {!compact && (
              <th scope="col" className={styles.num}>
                조회
              </th>
            )}
            <th scope="col">본 페이지</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((ref) => {
            const recent = isRecent(ref.lastViewedAt, today, nowTime);
            return (
              <tr key={ref.tag}>
                <th scope="row" className={styles.tag}>
                  {recent && <span className={styles.dot} aria-hidden="true" />}
                  {ref.tag}
                  {recent && <span className={styles.new}>새 방문</span>}
                </th>
                {!compact && (
                  <td className={styles.time}>{relativeDateTime(ref.firstViewedAt, today)}</td>
                )}
                <td className={styles.time}>{relativeDateTime(ref.lastViewedAt, today)}</td>
                <td className={styles.num}>{formatCount(ref.visits)}</td>
                {!compact && <td className={styles.num}>{formatCount(ref.views)}</td>}
                <td className={styles.pages}>{pageList(ref.pages, titles, compact ? 2 : 4)}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
