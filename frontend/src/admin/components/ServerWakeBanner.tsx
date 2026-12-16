import { useEffect, useState } from 'react';
import GlassCard from '../../components/ui/GlassCard';
import { useServerHealth } from '../api/health';
import styles from './ServerWakeBanner.module.css';

/** 이 시간 안에 응답하면 안내를 띄우지 않는다 (깨어 있는 서버에서 번쩍이지 않게) */
const SHOW_AFTER_MS = 1500;

type ServerWakeBannerProps = {
  /** page: 관리자 본문 맨 위(기본) / inline: 로그인 카드 안에 맞춘 작은 모양 */
  variant?: 'page' | 'inline';
};

/**
 * 서버 깨우기 안내 (3-3) — 로그인·관리자 화면에 들어오면 /api/health를 부르고(useServerHealth),
 * 1.5초 넘게 응답이 없으면 "서버를 깨우는 중 (최대 1분)", 응답이 오면 숨김, 끝내 실패하면 다시 시도 버튼.
 * 무료 서버(Render)는 15분 동안 요청이 없으면 잠들어서 첫 요청이 30~60초 걸린다.
 */
export default function ServerWakeBanner({ variant = 'page' }: ServerWakeBannerProps) {
  const health = useServerHealth();
  const bannerClass = variant === 'inline' ? `${styles.banner} ${styles.inline}` : styles.banner;
  const waiting = health.isPending && health.fetchStatus === 'fetching';
  const [slow, setSlow] = useState(false);

  useEffect(() => {
    if (!waiting) return;
    const timer = window.setTimeout(() => setSlow(true), SHOW_AFTER_MS);
    return () => {
      window.clearTimeout(timer);
      setSlow(false);
    };
  }, [waiting]);

  if (health.isError) {
    return (
      <GlassCard className={`${bannerClass} ${styles.error}`} dashed role="alert">
        <p>서버에 연결하지 못했습니다. 잠시 뒤 다시 시도해 주세요.</p>
        <button className={styles.retry} type="button" onClick={() => health.refetch()}>
          다시 시도
        </button>
      </GlassCard>
    );
  }

  // role="status"는 처음부터 두어야 내용이 바뀔 때 화면 읽기 프로그램이 읽어 준다
  return (
    <div role="status">
      {waiting && slow && (
        <GlassCard className={bannerClass} dashed>
          <p>
            <span aria-hidden="true">⏳ </span>
            서버를 깨우는 중이에요 (최대 1분) — 무료 서버가 쉬고 있으면 처음 한 번 오래 걸립니다.
          </p>
        </GlassCard>
      )}
    </div>
  );
}
