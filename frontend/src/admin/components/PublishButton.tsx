import { useId } from 'react';
import { useLatestPublish } from '../api/publish';
import { formatDateTime } from '../format';
import styles from './PublishButton.module.css';
import usePublishAction from './usePublishAction';

/**
 * [사이트에 반영] + 마지막 반영 시각 (3-3, 1-8 "저장과 반영 분리").
 * 누르면 Vercel이 사이트를 다시 만든다(1~2분). 1분 안에 다시 누르면 서버가 429로 막고 안내 문구를 준다.
 */
export default function PublishButton() {
  const latest = useLatestPublish();
  const { run, isPending, message } = usePublishAction();
  const lastId = useId();

  let lastText = '마지막 반영: 불러오는 중…';
  if (latest.isError) lastText = '마지막 반영: 불러오지 못함';
  else if (latest.data === null) lastText = '아직 반영한 적 없음';
  else if (latest.data) {
    const failed = latest.data.status === 'FAILED' ? ' (요청 실패)' : '';
    lastText = `마지막 반영: ${formatDateTime(latest.data.requestedAt)}${failed}`;
  }

  return (
    <div className={styles.wrap}>
      <button
        className={styles.button}
        type="button"
        onClick={run}
        aria-disabled={isPending}
        aria-describedby={lastId}
      >
        {isPending ? '요청 중…' : '사이트에 반영'}
      </button>
      <p id={lastId} className={styles.last}>
        {lastText}
      </p>
      {/* 결과 안내 — 성공은 status, 실패는 alert로 읽어 준다 */}
      <p role="status" className={styles.ok}>
        {message?.tone === 'ok' ? message.text : ''}
      </p>
      <p role="alert" className={styles.error}>
        {message?.tone === 'error' ? message.text : ''}
      </p>
    </div>
  );
}
