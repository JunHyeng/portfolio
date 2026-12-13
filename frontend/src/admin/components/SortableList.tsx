import {
  closestCenter,
  DndContext,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type Announcements,
  type DragEndEvent,
  type UniqueIdentifier,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import type { ReactNode } from 'react';

/**
 * 드래그로 순서 바꾸기 (3-3 SortableList, 시안 v2-13) — @dnd-kit.
 * - 마우스·터치: 손잡이(⋮⋮)를 끌어서 놓기
 * - 키보드: 손잡이에서 Space → ↑↓ → Space(놓기) / Esc(취소). 화면 읽기 프로그램에 한국어로 알려 줌
 * - 끌기 말고도 [위로]·[아래로] 버튼을 따로 둔다 (WCAG 2.5.7 — 부르는 쪽에서)
 * 놓으면 onReorder(새 id 순서) — 저장(PUT /order)은 부르는 쪽에서.
 */

type Props = {
  ids: number[];
  /** 알림 문장에 쓸 이름 */
  getLabel: (id: number) => string;
  onReorder: (ids: number[], movedId: number) => void;
  children: ReactNode;
};

const INSTRUCTIONS =
  'Space 키로 집은 뒤 위·아래 화살표로 옮기고, Space 키로 놓습니다. Esc 키를 누르면 취소합니다.';

export default function SortableList({ ids, getLabel, onReorder, children }: Props) {
  const sensors = useSensors(
    // 4px 넘게 움직여야 끌기 시작 — 손잡이를 그냥 누르는 것과 구분
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  const name = (id: UniqueIdentifier) => `'${getLabel(Number(id))}'`;
  const position = (id: UniqueIdentifier) => `${ids.indexOf(Number(id)) + 1}번째`;

  const announcements: Announcements = {
    onDragStart: ({ active }) => `${name(active.id)} 집음. 지금 ${position(active.id)}입니다.`,
    onDragOver: ({ active, over }) =>
      over ? `${name(active.id)} ${position(over.id)} 위치` : `${name(active.id)} 목록 밖`,
    onDragEnd: ({ active, over }) =>
      over
        ? `${name(active.id)}을(를) ${position(over.id)}에 놓았습니다.`
        : `${name(active.id)} 옮기기를 취소했습니다.`,
    onDragCancel: ({ active }) =>
      `${name(active.id)} 옮기기를 취소했습니다. ${position(active.id)} 그대로입니다.`,
  };

  const handleDragEnd = ({ active, over }: DragEndEvent) => {
    if (!over || active.id === over.id) return;
    const from = ids.indexOf(Number(active.id));
    const to = ids.indexOf(Number(over.id));
    if (from < 0 || to < 0) return;
    onReorder(arrayMove(ids, from, to), Number(active.id));
  };

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragEnd={handleDragEnd}
      // 숨은 안내문·알림 영역은 body에 — 표(tbody) 안에 div가 들어가지 않게
      accessibility={{
        announcements,
        screenReaderInstructions: { draggable: INSTRUCTIONS },
        container: document.body,
      }}
    >
      <SortableContext items={ids} strategy={verticalListSortingStrategy}>
        {children}
      </SortableContext>
    </DndContext>
  );
}
