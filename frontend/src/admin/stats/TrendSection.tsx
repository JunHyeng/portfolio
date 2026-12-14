import { useId, useState, type ReactNode } from 'react';
import GlassCard from '../../components/ui/GlassCard';
import type { StatsDay } from '../api/stats';
import panel from './StatsPanel.module.css';
import { formatCount, koreanDate, trendSummary } from './statsMath';
import TrendChart from './TrendChart';
import styles from './TrendSection.module.css';

type Props = {
  title: string;
  daily: StatsDay[];
  /** 제목 줄 오른쪽 (예: 전체 통계 보기 링크) */
  action?: ReactNode;
  height?: number;
};

/**
 * 날짜별 추이 카드 — 제목 · 요약 문장 · 범례 · [표로 보기] · 그래프 (3-10 6장).
 * 요약 문장과 표가 그래프와 같은 내용을 글로 준다. 표는 버튼으로 펼침(aria-expanded).
 */
export default function TrendSection({ title, daily, action, height }: Props) {
  const id = useId();
  const [showTable, setShowTable] = useState(false);

  return (
    <GlassCard as="section" aria-labelledby={`${id}-title`} className={panel.panel}>
      <div className={panel.header}>
        <h2 id={`${id}-title`} className={panel.title}>
          {title}
        </h2>
        <div className={styles.tools}>
          {action}
          <button
            type="button"
            className={styles.tableToggle}
            aria-expanded={showTable}
            aria-controls={`${id}-table`}
            onClick={() => setShowTable((value) => !value)}
          >
            {showTable ? '표 닫기' : '표로 보기'}
          </button>
        </div>
      </div>

      <p className={panel.summary}>{trendSummary(daily)}</p>

      <ul className={styles.legend} aria-label="범례">
        <li>
          <span className={`${styles.swatch} ${styles.swatchVisits}`} aria-hidden="true" />
          방문 (실선)
        </li>
        <li>
          <span className={`${styles.swatch} ${styles.swatchViews}`} aria-hidden="true" />
          페이지 조회 (점선)
        </li>
      </ul>

      <TrendChart daily={daily} height={height} />

      <div id={`${id}-table`} className={styles.tableWrap} hidden={!showTable}>
        <table className={styles.table}>
          <caption className="sr-only">{title} — 날짜별 방문·페이지 조회·순방문자</caption>
          <thead>
            <tr>
              <th scope="col">날짜</th>
              <th scope="col">방문</th>
              <th scope="col">페이지 조회</th>
              <th scope="col">순방문자 (추정)</th>
            </tr>
          </thead>
          <tbody>
            {daily.map((day) => (
              <tr key={day.date}>
                <th scope="row">{koreanDate(day.date)}</th>
                <td>{formatCount(day.visits)}</td>
                <td>{formatCount(day.views)}</td>
                <td>{formatCount(day.visitors)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </GlassCard>
  );
}
