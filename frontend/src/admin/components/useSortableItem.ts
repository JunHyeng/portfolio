import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import type { CSSProperties } from 'react';
import useReducedMotion from '../../hooks/useReducedMotion';

/**
 * 목록의 한 줄 — row에 setNodeRef·style, 손잡이 버튼에 handleRef·handleProps를 붙인다.
 * 가로로는 움직이지 않게 x는 0으로.
 */
export default function useSortableItem(id: number) {
  const reduced = useReducedMotion();
  const sortable = useSortable({
    id,
    attributes: { roleDescription: '순서 변경 손잡이' },
    transition: reduced ? null : undefined,
  });
  const { transform, transition, isDragging } = sortable;

  const style: CSSProperties = {
    transform: CSS.Translate.toString(transform ? { ...transform, x: 0 } : null),
    transition: reduced ? undefined : transition,
  };

  return {
    setNodeRef: sortable.setNodeRef,
    style,
    isDragging,
    handleRef: sortable.setActivatorNodeRef,
    handleProps: { ...sortable.attributes, ...sortable.listeners },
  };
}
