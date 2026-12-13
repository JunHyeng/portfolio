import { Link } from 'react-router';
import GlassCard from '../../components/ui/GlassCard';
import { useProjects } from '../api/projects';
import { useLatestPublish } from '../api/publish';
import PublishButton from '../components/PublishButton';
import { formatDate, formatTime } from '../format';
import useAdminMeta from '../useAdminMeta';
import ProjectSummaryTable from './dashboard/ProjectSummaryTable';
import styles from './DashboardPage.module.css';

/**
 * 대시보드 (시안 08-admin, 3-3) — 프로젝트 수·마지막 반영·[사이트에 반영]·프로젝트 목록.
 * 목록의 공개 토글·순서 변경·수정·삭제는 프로젝트 화면(T13-1)에서.
 */
export default function DashboardPage() {
  useAdminMeta('대시보드');
  const projects = useProjects();
  const latest = useLatestPublish();

  const list = projects.data ?? [];
  const publishedCount = list.filter((project) => project.published).length;
  const count = (value: number) => (projects.data ? String(value) : '–');

  let lastValue = '–';
  let lastSub = latest.isPending ? '불러오는 중…' : '';
  if (latest.data === null) {
    lastValue = '없음';
    lastSub = '아직 반영한 적 없음';
  } else if (latest.data) {
    lastValue = formatTime(latest.data.requestedAt);
    lastSub =
      formatDate(latest.data.requestedAt) + (latest.data.status === 'FAILED' ? ' · 요청 실패' : '');
  }

  const stats = [
    { label: '공개 프로젝트', value: count(publishedCount), sub: '사이트에 보이는 프로젝트' },
    { label: '비공개', value: count(list.length - publishedCount), sub: '작성 중·숨김' },
    { label: '마지막 반영', value: lastValue, sub: lastSub },
    { label: '전체 프로젝트', value: count(list.length), sub: '공개 + 비공개' },
  ];

  return (
    <>
      <div className={styles.header}>
        <h1 className={styles.title}>대시보드</h1>
        <div className={styles.actions}>
          <PublishButton />
          <Link className={styles.secondary} to="/admin/projects/new">
            + 새 프로젝트
          </Link>
        </div>
      </div>

      <section aria-labelledby="dashboard-stats" className={styles.statsSection}>
        <h2 id="dashboard-stats" className="sr-only">
          현황
        </h2>
        <ul className={styles.stats}>
          {stats.map((stat) => (
            <GlassCard as="li" key={stat.label} className={styles.stat}>
              <p className={styles.statLabel}>{stat.label}</p>
              <p className={styles.statValue}>{stat.value}</p>
              <p className={styles.statSub}>{stat.sub}</p>
            </GlassCard>
          ))}
        </ul>
      </section>

      <GlassCard as="section" aria-labelledby="dashboard-projects" className={styles.panel}>
        <div className={styles.panelHeader}>
          <h2 id="dashboard-projects" className={styles.panelTitle}>
            프로젝트
          </h2>
          <Link className={styles.more} to="/admin/projects">
            전체 관리
          </Link>
        </div>
        <ProjectSummaryTable query={projects} />
      </GlassCard>
    </>
  );
}
