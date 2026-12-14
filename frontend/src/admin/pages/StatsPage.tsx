import { useId, useMemo, useState } from 'react';
import GlassCard from '../../components/ui/GlassCard';
import { useProjects } from '../api/projects';
import type { StatsRange } from '../api/stats';
import PageHeader from '../components/PageHeader';
import KpiCards, { type Kpi } from '../stats/KpiCards';
import RangePicker, { type RangePreset } from '../stats/RangePicker';
import StatsBreakdown from '../stats/StatsBreakdown';
import panel from '../stats/StatsPanel.module.css';
import { projectTitles } from '../stats/statsLabels';
import {
  formatCount,
  lastDays,
  percentDelta,
  rangeDays,
  todayString,
  viewsPerVisit,
} from '../stats/statsMath';
import StatsStatus from '../stats/StatsStatus';
import TrendSection from '../stats/TrendSection';
import useStatsCompare from '../stats/useStatsCompare';
import useAdminMeta from '../useAdminMeta';
import styles from './StatsPage.module.css';

/**
 * 방문 통계 (시안 v2-12, TA-5) — 기간 선택 · 숫자 카드 4개 · 날짜별 추이 · 프로젝트별 · 유입 경로 · 기기 ·
 * 많이 본 페이지 · 회사 링크. 그래프마다 요약 문장과 표(3-10 6장).
 */
export default function StatsPage() {
  useAdminMeta('방문 통계');
  const visitorsNoteId = useId();
  const today = useMemo(() => todayString(), []);
  const [preset, setPreset] = useState<RangePreset>(30);
  const [range, setRange] = useState<StatsRange>(() => lastDays(30, today));
  const { current, previous } = useStatsCompare(range);
  const projects = useProjects();
  const stats = current.data;
  const titles = projectTitles(stats, projects.data);

  const days = rangeDays(range);
  const against = `지난 ${days}일`;
  const totals = stats?.totals;
  const prev = previous?.totals;
  const show = (value: number | undefined) => (value === undefined ? '–' : formatCount(value));
  const kpis: Kpi[] = [
    {
      label: '방문',
      value: show(totals?.visits),
      unit: '회',
      delta: totals && prev ? percentDelta(totals.visits, prev.visits, against) : null,
    },
    {
      label: '순방문자 (추정)',
      value: show(totals?.visitors),
      unit: '명',
      delta: totals && prev ? percentDelta(totals.visitors, prev.visitors, against) : null,
      description: {
        id: visitorsNoteId,
        text: '쿠키 없이 하루 단위로 세어 날마다 더한 값이라, 여러 날 온 사람은 여러 번 셉니다.',
      },
    },
    {
      label: '페이지 조회',
      value: show(totals?.views),
      unit: '회',
      delta: totals && prev ? percentDelta(totals.views, prev.views, against) : null,
    },
    {
      label: '방문당 페이지',
      value: totals ? String(viewsPerVisit(totals.views, totals.visits)) : '–',
      unit: '쪽',
      delta:
        totals && prev && prev.visits > 0
          ? percentDelta(
              viewsPerVisit(totals.views, totals.visits),
              viewsPerVisit(prev.views, prev.visits),
              against,
            )
          : null,
    },
  ];

  return (
    <>
      <PageHeader title="방문 통계" />

      <div className={styles.controls}>
        <RangePicker
          preset={preset}
          range={range}
          today={today}
          onChange={(nextPreset, nextRange) => {
            setPreset(nextPreset);
            setRange(nextRange);
          }}
        />
        <p className={panel.meta}>
          {range.from} ~ {range.to} · 관리자·봇 제외 · 증감은 바로 앞 {days}일과 비교
        </p>
      </div>

      <StatsStatus query={current} />

      <div className={styles.body} aria-busy={current.isFetching}>
        <KpiCards items={kpis} label="기간 합계" />

        {stats ? (
          <>
            <TrendSection title="날짜별 추이" daily={stats.daily} />
            <StatsBreakdown stats={stats} projects={projects.data} titles={titles} today={today} />
          </>
        ) : (
          current.isPending && (
            <GlassCard className={panel.panel}>
              <p className={panel.empty}>통계를 불러오는 중…</p>
            </GlassCard>
          )
        )}
      </div>
    </>
  );
}
