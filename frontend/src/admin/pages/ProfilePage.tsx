import GlassCard from '../../components/ui/GlassCard';
import { useProfile } from '../api/profile';
import useAdminMeta from '../useAdminMeta';
import ProfileEditForm from './profile/ProfileEditForm';
import styles from './profile/Profile.module.css';

/** 프로필 /admin/profile (T14-1, 시안 v2-14, 1-8) — 받은 뒤 폼을 그림 */
export default function ProfilePage() {
  const profile = useProfile();
  useAdminMeta('프로필');

  if (profile.isError) {
    return (
      <>
        <h1 className={styles.title}>프로필</h1>
        <GlassCard className={styles.notice} role="alert">
          <p>{profile.error.message}</p>
          <button className={styles.retry} type="button" onClick={() => profile.refetch()}>
            다시 시도
          </button>
        </GlassCard>
      </>
    );
  }

  if (profile.isPending) {
    return (
      <>
        <h1 className={styles.title}>프로필</h1>
        <p className={styles.loading}>불러오는 중…</p>
      </>
    );
  }

  return <ProfileEditForm profile={profile.data} />;
}
