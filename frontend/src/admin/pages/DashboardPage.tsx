import { useId, useMemo } from 'react';
import { Link } from 'react-router';
import GlassCard from '../../components/ui/GlassCard';
import { useProjects } from '../api/projects';
import PageHeader, { PageHeaderLink } from '../components/PageHeader';
import PublishButton from '../components/PublishButton';
import BarTable from '../stats/BarTable';
import KpiCards, { type Kpi } from '../stats/KpiCards';
import RefTable from '../stats/RefTable';
import panel from '../stats/StatsPanel.module.css';
import { projectTitles, projectViewRows } from '../stats/statsLabels';
import {
  countDelta,
  formatCount,
  lastDays,
  percentDelta,
  todayString,
  topSummary,
} from '../stats/statsMath';
import StatsStatus from '../stats/StatsStatus';
import TrendSection from '../stats/TrendSection';
import useStatsCompare from '../stats/useStatsCompare';
import useAdminMeta from '../useAdminMeta';
import ContentStatus from './dashboard/ContentStatus';
import styles from './DashboardPage.module.css';

/**
 * 대시보드 (시안 v2-11, TA-5) — 최근 7일 방문 숫자 카드 · 추이 그래프 · 많이 본 프로젝트 ·
 * 회사 링크 최근 방문 · 콘텐츠 상태. 자세한 통계는 방문 통계 화면(/admin/stats).
 */
export default function DashboardPage() {
  useAdminMeta('대시보드');
  const visitorsNoteId = useId();
  const today = useMemo(() => todayString(), []);
  const range = useMemo(() => lastDays(7, today), [today]);
  const { current, previous } = useStatsCompare(range);
  const projects = useProjects();
  const stats = current.data;
  const prev = previous?.totals;
  const titles = projectTitles(stats, projects.data);

  const todayRow = stats?.daily[stats.daily.length - 1];
  const yesterdayRow = stats?.daily[stats.daily.length - 2];
  const projectViews = stats?.projects.reduce((sum, row) => sum + row.views, 0);
  const prevProjectViews = previous?.projects.reduce((sum, row) => sum + row.views, 0);
  const show = (value: number | undefined) => (value === undefined ? '–' : formatCount(value));
  const against = '지난 7일';
  const projectRows = projectViewRows(stats, projects.data).slice(0, 5);

  const kpis: Kpi[] = [
    {
      label: '오늘 방문',
      value: show(todayRow?.visits),
      unit: '회',
      delta:
        todayRow && yesterdayRow ? countDelta(todayRow.visits, yesterdayRow.visits, '어제') : null,
    },
    {
      label: '최근 7일 방문',
      value: show(stats?.totals.visits),
      unit: '회',
      delta: stats && prev ? percentDelta(stats.totals.visits, prev.visits, against) : null,
    },
    {
      label: '순방문자 (7일, 추정)',
      value: show(stats?.totals.visitors),
      unit: '명',
      delta: stats && prev ? percentDelta(stats.totals.visitors, prev.visitors, against) : null,
      description: {
        id: visitorsNoteId,
        text: '쿠키 없이 하루 단위로 세어 날마다 더한 값이라, 여러 날 온 사람은 여러 번 셉니다.',
      },
    },
    {
      label: '프로젝트 조회 (7일)',
      value: show(projectViews),
      unit: '회',
      delta:
        projectViews !== undefined && prevProjectViews !== undefined
          ? percentDelta(projectViews, prevProjectViews, against)
          : null,
    },
  ];

  return (
    <>
      <PageHeader title="대시보드">
        <PublishButton />
        <PageHeaderLink to="/admin/projects/new">+ 새 프로젝트</PageHeaderLink>
      </PageHeader>

      <StatsStatus query={current} />

      <div className={styles.body}>
        <section aria-labelledby="dashboard-kpi">
          <h2 id="dashboard-kpi" className="sr-only">
            최근 7일 방문 요약
          </h2>
          <KpiCards items={kpis} label="최근 7일 방문 요약" />
          <p className={styles.kpiNote}>
            ▲▼는 바로 앞 7일(오늘 방문은 어제)과 비교 · 관리자·봇 제외
          </p>
        </section>

        <div className={styles.row}>
          {stats ? (
            <TrendSection
              title="최근 7일 방문"
              daily={stats.daily}
              height={240}
              action={
                <Link className={panel.link} to="/admin/stats">
                  전체 통계 보기 →
                </Link>
              }
            />
          ) : (
            <GlassCard className={panel.panel}>
              <p className={panel.empty}>
                {current.isError ? '통계를 불러오지 못했어요.' : '통계를 불러오는 중…'}
              </p>
            </GlassCard>
          )}

          <GlassCard as="section" aria-labelledby="dashboard-projects" className={panel.panel}>
            <h2 id="dashboard-projects" className={panel.title}>
              많이 본 프로젝트 <span className={panel.meta}>7일</span>
            </h2>
            <p className={panel.summary}>{topSummary(projectRows, '프로젝트', '조회', '개')}</p>
            <BarTable
              caption="최근 7일 프로젝트별 조회 수 (많은 순 5개)"
              valueHeader="조회"
              rows={projectRows}
            />
            <p className={panel.note}>비공개 프로젝트는 조회되지 않아요.</p>
          </GlassCard>
        </div>

        <div className={styles.row}>
          <GlassCard as="section" aria-labelledby="dashboard-refs" className={panel.panel}>
            <div className={panel.header}>
              <h2 id="dashboard-refs" className={panel.title}>
                회사 링크 최근 방문
              </h2>
              <Link className={panel.link} to="/admin/stats">
                링크 만들기 →
              </Link>
            </div>
            <RefTable refs={stats?.refs ?? []} titles={titles} today={today} compact limit={5} />
          </GlassCard>

          <ContentStatus />
        </div>
      </div>
    </>
  );
}
