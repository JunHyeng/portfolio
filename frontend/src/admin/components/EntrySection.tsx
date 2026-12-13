import type { UseQueryResult } from '@tanstack/react-query';
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import GlassCard from '../../components/ui/GlassCard';
import type { ListItem, ListResource } from '../api/listResource';
import PendingChangesBar from '../pages/projects/PendingChangesBar';
import ConfirmDialog from './ConfirmDialog';
import EntryCardList, { type EntryCard } from './EntryCardList';
import EntryEditPanel from './EntryEditPanel';
import EntryListBody from './EntryListBody';
import type { EntryFormConfig } from './entryForm';
import useEntryActions from './useEntryActions';
import useEntryEditor, { type PendingSection } from './useEntryEditor';
import useFocusNext from './useFocusNext';
import styles from './EntrySection.module.css';

export type EntryEditor<F extends object, B extends object> = ReturnType<
  typeof useEntryEditor<F, B>
>;

type Props<F extends object, B extends object> = {
  resource: ListResource<B>;
  query: UseQueryResult<ListItem<B>[]>;
  config: EntryFormConfig<F, B, ListItem<B>>;
  pending: PendingSection;
  /** 화면 글자에 쓰는 이름 (예: "경력") */
  noun: string;
  toCard: (item: ListItem<B>) => EntryCard;
  renderFields: (editor: EntryEditor<F, B>) => ReactNode;
  /** 왼쪽 위 (탭 등) */
  toolbar: ReactNode;
  /** 목록 영역에 붙일 속성 (탭 패널 id·이름) */
  regionProps: { id: string; 'aria-labelledby': string; role?: string };
  /** 삭제 확인 설명 */
  deleteNote?: string;
  /** 저장 안 한 변경이 생기거나 없어질 때 (탭 바꾸기 전 확인용) */
  onDirtyChange?: (dirty: boolean) => void;
  /** 일부만 보일 때 (기술 수준별 탭) — 순서는 보이는 것끼리 바꾸고 전체 순서에 합쳐 저장 */
  filter?: (item: ListItem<B>) => boolean;
  /** 목록 위 안내 앞부분 (순서가 사이트 어디에 쓰이는지) */
  hint?: string;
  /** 저장한 항목이 filter 밖으로 나갔을 때 덧붙일 안내 (예: 다른 탭으로 옮겨짐) */
  hiddenNote?: (item: ListItem<B>) => string;
};

/**
 * "목록 + 옆 패널 편집" 한 덩어리 (시안 v2-15, 1-8 "목록 + 인라인 편집").
 * 경력·자격증(T14-2)이 쓰고, 기술·링크(T14-3)도 같은 틀을 쓴다.
 * 포커스: 패널 열림 → 첫 칸 / 닫힘 → 열었던 버튼 / 저장 → 그 카드의 [수정] / 삭제 → 목록 제목
 */
export default function EntrySection<F extends object, B extends object>(props: Props<F, B>) {
  const { resource, query, config, pending, noun, toCard, filter } = props;
  const list = query.data ?? [];
  const visible = filter ? list.filter(filter) : list;
  const cards = visible.map(toCard);
  const labelOf = (item: ListItem<B>) => toCard(item).title;
  const editor = useEntryEditor(resource, config, pending);
  const actions = useEntryActions(resource, list, labelOf, pending, visible);

  const { onDirtyChange } = props;
  useEffect(() => {
    onDirtyChange?.(editor.dirty);
  }, [editor.dirty, onDirtyChange]);
  // 사라질 때(탭 바꿈) 변경 없음으로
  useEffect(() => () => onDirtyChange?.(false), [onDirtyChange]);

  const [deleteTarget, setDeleteTarget] = useState<ListItem<B> | null>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const triggerRef = useRef<HTMLElement | null>(null);
  const { focusLater, registerEdit } = useFocusNext();

  const openEditor = (item: ListItem<B> | null, trigger: HTMLElement) => {
    actions.setMessage(null);
    const wasOpen = editor.target !== null;
    if (!editor.open(item)) return;
    triggerRef.current = trigger;
    // 이미 열린 패널에 다른 항목을 띄우면 패널이 다시 열리지 않으니 여기서 첫 칸으로
    if (wasOpen) requestAnimationFrame(editor.focusFirst);
  };

  const closeEditor = () => {
    if (editor.close()) focusLater(triggerRef.current);
  };

  const openDelete = (id: number, trigger: HTMLButtonElement) => {
    actions.resetDelete();
    triggerRef.current = trigger;
    setDeleteTarget(list.find((item) => item.id === id) ?? null);
  };

  /** 삭제 대화상자가 닫힌 뒤 포커스 — 취소: [삭제] 버튼 / 삭제됨: 목록 제목 */
  const deleteFocus = useRef<HTMLElement | null>(null);
  const closeDelete = useCallback(() => setDeleteTarget(null), []);
  const afterDeleteClosed = useCallback(() => {
    focusLater(deleteFocus.current);
  }, [focusLater]);

  const confirmDelete = () => {
    if (!deleteTarget) return;
    actions.deleteItem(deleteTarget, () => {
      if (editor.target?.id === deleteTarget.id) editor.dismiss();
      deleteFocus.current = headingRef.current;
      setDeleteTarget(null);
    });
  };

  const body = (
    <EntryListBody
      query={query}
      empty={visible.length === 0}
      emptyText={`아직 ${noun} 항목이 없어요. [+ ${noun} 추가]로 넣어 보세요.`}
    >
      <EntryCardList
        cards={cards}
        selectedId={editor.target?.id ?? null}
        onEdit={(id, trigger) => openEditor(list.find((item) => item.id === id) ?? null, trigger)}
        onDelete={openDelete}
        onReorder={actions.saveOrder}
        onMove={actions.move}
        registerEdit={registerEdit}
      />
    </EntryListBody>
  );

  return (
    <>
      <div className={styles.toolbar}>
        {props.toolbar}
        <button
          type="button"
          className={styles.add}
          aria-haspopup="dialog"
          onClick={(event) => openEditor(null, event.currentTarget)}
        >
          + {noun} 추가
        </button>
      </div>

      <div className={`${styles.layout} ${editor.target ? styles.withPanel : ''}`}>
        <GlassCard {...props.regionProps} className={styles.panel}>
          <h2 ref={headingRef} tabIndex={-1} className="sr-only">
            {noun} 목록 {visible.length}개
          </h2>
          <p className={styles.hint}>
            {props.hint ?? '끌어서 순서 변경(사이트 소개 화면 순서)'} · 키보드는 ⋮⋮에서 Space → ↑ ↓
          </p>
          {body}
          <p role="status" className={styles.ok}>
            {actions.message?.tone === 'ok' ? actions.message.text : ''}
          </p>
          <p role="alert" className={styles.error}>
            {actions.message?.tone === 'error' ? actions.message.text : ''}
          </p>
          <PendingChangesBar />
        </GlassCard>

        <EntryEditPanel
          open={editor.target !== null}
          title={`${noun} ${editor.target?.id === null ? '추가' : '수정'}`}
          error={editor.error}
          dirty={editor.dirty}
          saving={editor.saving}
          onSubmit={(event) =>
            editor.submit(event, (saved, created) => {
              // 다른 탭으로 옮겨져 카드가 안 보이면 목록 제목으로
              const shown = !filter || filter(saved);
              focusLater(shown ? saved.id : headingRef.current);
              const moved = shown ? '' : ` ${props.hiddenNote?.(saved) ?? ''}`;
              actions.setMessage({
                tone: 'ok',
                text: `'${labelOf(saved)}'을(를) ${created ? '추가' : '저장'}했습니다.${moved} 사이트에는 [사이트에 반영]을 눌러야 보여요.`,
              });
            })
          }
          onRequestClose={closeEditor}
          onOpened={editor.focusFirst}
        >
          {props.renderFields(editor)}
        </EntryEditPanel>
      </div>

      <ConfirmDialog
        open={deleteTarget !== null}
        title={`'${deleteTarget ? labelOf(deleteTarget) : ''}'을(를) 삭제할까요?`}
        description={props.deleteNote ?? '되돌릴 수 없어요.'}
        confirmLabel="삭제"
        busy={actions.deleting}
        error={actions.deleteError}
        onConfirm={confirmDelete}
        onCancel={() => {
          deleteFocus.current = triggerRef.current;
          closeDelete();
        }}
        onClosed={afterDeleteClosed}
      />
    </>
  );
}
