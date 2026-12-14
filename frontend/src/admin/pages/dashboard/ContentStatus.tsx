import { Link } from 'react-router';
import GlassCard from '../../../components/ui/GlassCard';
import { useProjects } from '../../api/projects';
import { useLatestPublish } from '../../api/publish';
import { formatDateTime } from '../../format';
import { usePendingChanges } from '../../pendingChanges';
import panel from '../../stats/StatsPanel.module.css';
import styles from './ContentStatus.module.css';

/**
 * 콘텐츠 상태 (시안 v2-11 오른쪽 아래) — 공개·비공개 프로젝트 수, 마지막 반영, 반영 안 된 변경.
 * 시안의 "반영 횟수"는 반영 기록 API가 마지막 1건만 주므로 뺐다(9-2).
 */
export default function ContentStatus() {
  const projects = useProjects();
  const latest = useLatestPublish();
  const pending = usePendingChanges();

  const list = projects.data;
  const published = list?.filter((project) => project.published).length;
  const count = (value: number | undefined) => (value === undefined ? '–' : `${value}개`);

  let lastText = '불러오는 중…';
  if (latest.isError) lastText = '불러오지 못함';
  else if (latest.data === null) lastText = '아직 없음';
  else if (latest.data) {
    lastText =
      formatDateTime(latest.data.requestedAt) +
      (latest.data.status === 'FAILED' ? ' (요청 실패)' : '');
  }

  const rows = [
    { label: '공개 프로젝트', value: count(published) },
    {
      label: '비공개',
      value: count(list && published !== undefined ? list.length - published : undefined),
    },
    { label: '마지막 반영', value: lastText },
  ];

  return (
    <GlassCard as="section" aria-labelledby="dashboard-content" className={panel.panel}>
      <div className={panel.header}>
        <h2 id="dashboard-content" className={panel.title}>
          콘텐츠 상태
        </h2>
        <Link className={panel.link} to="/admin/projects">
          프로젝트 관리 →
        </Link>
      </div>
      <dl className={styles.list}>
        {rows.map((row) => (
          <div key={row.label} className={styles.row}>
            <dt>{row.label}</dt>
            <dd>{row.value}</dd>
          </div>
        ))}
      </dl>
      {pending.length > 0 ? (
        <p className={styles.pending}>
          <span aria-hidden="true">● </span>반영 안 된 변경 있음 ({pending.length}건) — [사이트에
          반영]을 눌러 주세요.
        </p>
      ) : (
        <p className={panel.note}>사이트에 반영 안 된 변경이 없어요.</p>
      )}
    </GlassCard>
  );
}
