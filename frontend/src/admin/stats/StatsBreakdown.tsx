import GlassCard from '../../components/ui/GlassCard';
import type { ProjectSummary } from '../api/projects';
import type { Stats } from '../api/stats';
import BarTable from './BarTable';
import DeviceBar from './DeviceBar';
import RefLinkMaker from './RefLinkMaker';
import RefTable from './RefTable';
import panel from './StatsPanel.module.css';
import { devicePercents, pageName, projectViewRows, referrerLabel } from './statsLabels';
import { topSummary } from './statsMath';
import styles from './StatsBreakdown.module.css';

type Props = {
  stats: Stats;
  projects: ProjectSummary[] | undefined;
  titles: Map<string, string>;
  today: string;
};

/** 방문 통계 화면 아래쪽 (시안 v2-12) — 프로젝트별·유입 경로·기기·많이 본 페이지·회사 링크 */
export default function StatsBreakdown({ stats, projects, titles, today }: Props) {
  const projectRows = projectViewRows(stats, projects);
  const referrerRows = stats.referrers.map((row) => ({
    key: row.host ?? '(direct)',
    label: referrerLabel(row.host),
    value: row.visits,
  }));
  const pageRows = stats.pages.map((row) => ({
    key: row.path,
    label: pageName(row.path, titles),
    value: row.views,
  }));
  const percents = devicePercents(stats.devices);
  const deviceTotal = stats.devices.DESKTOP + stats.devices.MOBILE + stats.devices.TABLET;

  return (
    <>
      <div className={styles.grid}>
        <GlassCard as="section" aria-labelledby="stats-projects" className={panel.panel}>
          <h2 id="stats-projects" className={panel.title}>
            프로젝트별 조회
          </h2>
          <p className={panel.summary}>{topSummary(projectRows, '프로젝트', '조회', '개')}</p>
          <BarTable
            caption="프로젝트별 상세 페이지 조회 수"
            valueHeader="조회"
            rows={projectRows}
          />
          <p className={panel.note}>비공개 프로젝트는 사이트에 없어 조회되지 않아요.</p>
        </GlassCard>

        <GlassCard as="section" aria-labelledby="stats-referrers" className={panel.panel}>
          <h2 id="stats-referrers" className={panel.title}>
            유입 경로
          </h2>
          <p className={panel.summary}>{topSummary(referrerRows, '경로', '방문')}</p>
          <BarTable
            caption="유입 경로별 방문 수 (많은 순 10곳)"
            valueHeader="방문"
            rows={referrerRows}
          />
          <p className={panel.note}>방문의 첫 페이지 기준 · 많은 순 10곳</p>
        </GlassCard>

        <GlassCard as="section" aria-labelledby="stats-devices" className={panel.panel}>
          <h2 id="stats-devices" className={panel.title}>
            기기
          </h2>
          <p className={panel.summary}>
            {deviceTotal === 0
              ? '아직 방문 기록이 없습니다.'
              : `PC ${percents.DESKTOP}% · 모바일 ${percents.MOBILE}% · 태블릿 ${percents.TABLET}% (페이지 조회 기준).`}
          </p>
          <DeviceBar devices={stats.devices} />
          <p className={panel.note}>브라우저 정보(User-Agent)로 나눠요.</p>
        </GlassCard>

        <GlassCard as="section" aria-labelledby="stats-pages" className={panel.panel}>
          <h2 id="stats-pages" className={panel.title}>
            많이 본 페이지
          </h2>
          <p className={panel.summary}>{topSummary(pageRows, '페이지', '조회', '개')}</p>
          <BarTable
            caption="페이지별 조회 수 (많은 순 10개)"
            valueHeader="조회"
            rows={pageRows}
            plain
          />
        </GlassCard>
      </div>

      <GlassCard as="section" aria-labelledby="stats-refs" className={panel.panel}>
        <h2 id="stats-refs" className={panel.title}>
          회사 링크 (ref)
        </h2>
        <RefLinkMaker />
        {stats.refs.length > 0 && (
          <p className={panel.summary}>
            {`회사 링크 ${stats.refs.length}개로 방문 ${stats.refs.reduce((sum, ref) => sum + ref.visits, 0)}회. 초록 점은 최근 24시간 안의 새 방문이에요.`}
          </p>
        )}
        <RefTable refs={stats.refs} titles={titles} today={today} />
      </GlassCard>
    </>
  );
}
