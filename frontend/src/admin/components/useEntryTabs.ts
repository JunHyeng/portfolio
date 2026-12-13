import { useCallback, useEffect, useRef } from 'react';
import { useSearchParams } from 'react-router';
import { entryPanelId, entryTabId } from './entryTabIds';

const DISCARD = '저장하지 않은 변경이 있어요. 버리고 탭을 바꿀까요?';

/**
 * 탭으로 나눈 "목록 + 옆 패널" 화면 공용 (경력·자격증 T14-2, 기술 수준 T14-3).
 * - 고른 탭은 주소 ?tab= 으로 기억 (첫 탭이면 주소에서 뺌)
 * - 저장 안 한 변경이 있으면 바꾸기 전에 확인 (EntrySection의 onDirtyChange를 handleDirty에 연결)
 * - 바뀐 뒤 새 탭에 포커스 (목록 덩어리와 함께 탭도 새로 그려져 누른 탭이 사라지므로)
 */
export default function useEntryTabs<T extends string>(tabs: readonly T[], idPrefix: string) {
  const [params, setParams] = useSearchParams();
  const raw = params.get('tab');
  const tab = tabs.find((item) => item === raw) ?? tabs[0];

  const dirtyRef = useRef(false);
  const handleDirty = useCallback((dirty: boolean) => {
    dirtyRef.current = dirty;
  }, []);

  const focusTab = useRef(false);
  useEffect(() => {
    if (!focusTab.current) return;
    focusTab.current = false;
    document.getElementById(entryTabId(idPrefix, tab))?.focus();
  }, [tab, idPrefix]);

  const changeTab = (next: T) => {
    if (next === tab) return;
    if (dirtyRef.current && !window.confirm(DISCARD)) return;
    focusTab.current = true;
    setParams(next === tabs[0] ? {} : { tab: next }, { replace: true });
  };

  /** 목록 영역(탭 패널)에 붙일 속성 */
  const regionProps = {
    id: entryPanelId(idPrefix, tab),
    role: 'tabpanel',
    'aria-labelledby': entryTabId(idPrefix, tab),
  };

  return { tab, changeTab, handleDirty, regionProps };
}
