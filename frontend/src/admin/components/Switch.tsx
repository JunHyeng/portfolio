import styles from './Switch.module.css';

type Props = {
  checked: boolean;
  /** 화면 읽기 프로그램이 읽는 이름 (예: "Draft Project 공개") */
  label: string;
  onChange: (next: boolean) => void;
  /** 저장 중 — 눌러도 아무 일 없음 (포커스는 유지되게 aria-disabled) */
  busy?: boolean;
};

/**
 * 켜고 끄는 스위치 (시안 v2-13 공개 토글) — role="switch" + aria-checked.
 * 켜짐/꺼짐은 손잡이 위치·채움으로도 구분된다 (색만으로 구분하지 않음).
 */
export default function Switch({ checked, label, onChange, busy = false }: Props) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      aria-disabled={busy || undefined}
      className={styles.switch}
      onClick={() => {
        if (!busy) onChange(!checked);
      }}
    >
      <span className={styles.track} aria-hidden="true">
        <span className={styles.thumb} />
      </span>
    </button>
  );
}
