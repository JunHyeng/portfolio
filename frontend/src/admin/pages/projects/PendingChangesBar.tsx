import { usePendingChanges } from '../../pendingChanges';
import usePublishAction from '../../components/usePublishAction';
import styles from './PendingChangesBar.module.css';

/**
 * 표 아래 "변경 N건이 아직 사이트에 반영되지 않았어요 (...)" + [사이트에 반영 →] (시안 v2-13).
 * 변경이 없으면 아무것도 안 보인다. 반영 결과 안내는 이 자리에서 (위쪽 버튼과 같은 동작).
 */
export default function PendingChangesBar() {
  const changes = usePendingChanges();
  const { run, isPending, message } = usePublishAction();

  return (
    <>
      {changes.length > 0 && (
        <div className={styles.bar}>
          <p className={styles.text}>
            <span className={styles.dot} aria-hidden="true" />
            변경 {changes.length}건이 아직 사이트에 반영되지 않았어요 (
            {changes.map((change) => change.label).join(', ')})
          </p>
          <button
            type="button"
            className={styles.publish}
            onClick={run}
            aria-disabled={isPending || undefined}
          >
            {isPending ? '요청 중…' : '사이트에 반영 →'}
          </button>
        </div>
      )}
      <p role="status" className={styles.ok}>
        {message?.tone === 'ok' ? message.text : ''}
      </p>
      <p role="alert" className={styles.error}>
        {message?.tone === 'error' ? message.text : ''}
      </p>
    </>
  );
}
