import type { KeyboardEvent } from 'react';
import { TAB_ORDER, tabId, tabPanelId, type CareerTab } from './tabIds';
import styles from './Careers.module.css';

type Props = {
  value: CareerTab;
  /** 바뀐 뒤 새 탭으로 포커스 옮기기는 부르는 쪽 (목록 덩어리와 함께 탭도 새로 그려짐) */
  onChange: (tab: CareerTab) => void;
  labels: Record<CareerTab, string>;
  counts: Record<CareerTab, number | undefined>;
};

/**
 * [경력 N] [자격증·학력 N] 탭 (시안 v2-15) — WAI-ARIA 탭 패턴.
 * ←→·Home·End로 옮기면 바로 바뀌고, 고른 탭만 Tab 순서에 들어간다.
 */
export default function CareerTabs({ value, onChange, labels, counts }: Props) {
  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    const index = TAB_ORDER.indexOf(value);
    let next: number | null = null;
    if (event.key === 'ArrowRight') next = (index + 1) % TAB_ORDER.length;
    else if (event.key === 'ArrowLeft') next = (index - 1 + TAB_ORDER.length) % TAB_ORDER.length;
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = TAB_ORDER.length - 1;
    if (next === null) return;
    event.preventDefault();
    onChange(TAB_ORDER[next]);
  };

  return (
    <div className={styles.tabs} role="tablist" aria-label="경력·자격증 구분">
      {TAB_ORDER.map((tab) => (
        <button
          key={tab}
          id={tabId(tab)}
          type="button"
          role="tab"
          className={styles.tab}
          aria-selected={value === tab}
          aria-controls={tabPanelId(tab)}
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
