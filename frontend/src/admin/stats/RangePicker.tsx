import { useId, useState, type FormEvent } from 'react';
import type { StatsRange } from '../api/stats';
import { lastDays, rangeError } from './statsMath';
import styles from './RangePicker.module.css';

export type RangePreset = 7 | 30 | 90 | 'custom';
const PRESETS: (7 | 30 | 90)[] = [7, 30, 90];

type Props = {
  preset: RangePreset;
  range: StatsRange;
  today: string;
  onChange: (preset: RangePreset, range: StatsRange) => void;
};

/**
 * 기간 선택 (시안 v2-12, 3-10 6장) — [7일][30일][90일][직접 선택] 은 aria-pressed,
 * 직접 선택은 이름표 있는 날짜 입력 2개 + [적용].
 */
export default function RangePicker({ preset, range, today, onChange }: Props) {
  const id = useId();
  const [customOpen, setCustomOpen] = useState(preset === 'custom');
  const [draft, setDraft] = useState<StatsRange>(range);
  const [error, setError] = useState<string | null>(null);

  const apply = (event: FormEvent) => {
    event.preventDefault();
    const message = rangeError(draft);
    setError(message);
    if (!message) onChange('custom', draft);
  };

  return (
    <div className={styles.picker}>
      <div className={styles.buttons} role="group" aria-label="기간">
        {PRESETS.map((days) => (
          <button
            key={days}
            type="button"
            className={styles.button}
            aria-pressed={preset === days}
            onClick={() => {
              setCustomOpen(false);
              setError(null);
              onChange(days, lastDays(days, today));
            }}
          >
            {days}일
          </button>
        ))}
        <button
          type="button"
          className={styles.button}
          aria-pressed={preset === 'custom'}
          aria-expanded={customOpen}
          aria-controls={`${id}-custom`}
          onClick={() => {
            setDraft(range);
            setCustomOpen((open) => !open);
          }}
        >
          직접 선택
        </button>
      </div>

      <form
        id={`${id}-custom`}
        className={styles.custom}
        hidden={!customOpen}
        onSubmit={apply}
        noValidate
      >
        <label className={styles.field}>
          <span>시작일</span>
          <input
            type="date"
            className={styles.date}
            value={draft.from}
            max={today}
            onChange={(event) => setDraft((value) => ({ ...value, from: event.target.value }))}
            aria-invalid={error !== null}
            aria-describedby={error ? `${id}-error` : undefined}
          />
        </label>
        <label className={styles.field}>
          <span>끝 날</span>
          <input
            type="date"
            className={styles.date}
            value={draft.to}
            max={today}
            onChange={(event) => setDraft((value) => ({ ...value, to: event.target.value }))}
            aria-invalid={error !== null}
            aria-describedby={error ? `${id}-error` : undefined}
          />
        </label>
        <button type="submit" className={styles.apply}>
          적용
        </button>
        {error && (
          <p id={`${id}-error`} className={styles.error} role="alert">
            {error}
          </p>
        )}
      </form>
    </div>
  );
}
