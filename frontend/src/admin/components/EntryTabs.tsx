import type { KeyboardEvent } from 'react';
import { entryPanelId, entryTabId } from './entryTabIds';
import styles from './EntryTabs.module.css';

type Props<T extends string> = {
  /** 탭 순서 */
  tabs: readonly T[];
  value: T;
  /** 바뀐 뒤 새 탭으로 포커스 옮기기는 부르는 쪽 (목록 덩어리와 함께 탭도 새로 그려짐) */
  onChange: (tab: T) => void;
  labels: Record<T, string>;
  counts: Record<T, number | undefined>;
  /** 탭 묶음 이름 (스크린 리더) */
  label: string;
  idPrefix: string;
};

/**
 * [경력 N] [자격증·학력 N] 같은 둥근 탭 (시안 v2-15, 기술 수준 탭 v2-16) — WAI-ARIA 탭 패턴.
 * ←→·Home·End로 옮기면 바로 바뀌고, 고른 탭만 Tab 순서에 들어간다.
 */
export default function EntryTabs<T extends string>({
  tabs,
  value,
  onChange,
  labels,
  counts,
  label,
  idPrefix,
}: Props<T>) {
  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    const index = tabs.indexOf(value);
    let next: number | null = null;
    if (event.key === 'ArrowRight') next = (index + 1) % tabs.length;
    else if (event.key === 'ArrowLeft') next = (index - 1 + tabs.length) % tabs.length;
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = tabs.length - 1;
    if (next === null) return;
    event.preventDefault();
    onChange(tabs[next]);
  };

  return (
    <div className={styles.tabs} role="tablist" aria-label={label}>
      {tabs.map((tab) => (
        <button
          key={tab}
          id={entryTabId(idPrefix, tab)}
          type="button"
          role="tab"
          className={styles.tab}
          aria-selected={value === tab}
          aria-controls={entryPanelId(idPrefix, tab)}
          tabIndex={value === tab ? 0 : -1}
          onClick={() => onChange(tab)}
          onKeyDown={handleKeyDown}
        >
          {labels[tab]}
          {counts[tab] !== undefined && <span className={styles.count}> {counts[tab]}</span>}
        </button>
      ))}
    </div>
  );
}
