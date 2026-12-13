import { Link } from 'react-router';
import GlassCard from '../../components/ui/GlassCard';
import useAdminMeta from '../useAdminMeta';
import styles from './ComingSoonPage.module.css';

type Props = {
  title: string;
  /** 이 화면을 만드는 작업 ID (3-6 스프린트 계획) */
  task: string;
};

/** 아직 만들지 않은 관리자 화면 자리 — 메뉴가 끊기지 않게 (T13·T14에서 하나씩 교체) */
export default function ComingSoonPage({ title, task }: Props) {
  useAdminMeta(title);
  return (
    <>
      <h1 className={styles.title}>{title}</h1>
      <GlassCard className={styles.card} dashed>
        <p>이 화면은 다음 작업({task})에서 만듭니다.</p>
        <Link className={styles.link} to="/admin">
          대시보드로 돌아가기
        </Link>
      </GlassCard>
    </>
  );
}
