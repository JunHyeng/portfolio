import { useServerHealth } from '../api/health';
import { formatSeconds } from '../format';
import styles from './ServerStatus.module.css';

/** 상단 서버 상태 알약 — "서버 켜짐 · 응답 0.2초" (시안 08-admin). 점 색만이 아니라 글자로도 상태를 알림 */
export default function ServerStatus() {
  const health = useServerHealth();

  let tone: 'ok' | 'wait' | 'down' = 'wait';
  let text = '서버 확인 중…';
  if (health.data) {
    tone = 'ok';
    text = `서버 켜짐 · 응답 ${formatSeconds(health.data.elapsedMs)}`;
  } else if (health.isError) {
    tone = 'down';
    text = '서버 응답 없음';
  }

  return (
    <p className={`${styles.pill} ${styles[tone]}`}>
      <span className={styles.dot} aria-hidden="true" />
      {text}
    </p>
  );
}
