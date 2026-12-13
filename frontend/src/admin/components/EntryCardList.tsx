import SortableList from './SortableList';
import useSortableItem from './useSortableItem';
import styles from './EntryCardList.module.css';

/** 카드 한 장에 보일 값 */
export type EntryCard = {
  id: number;
  title: string;
  /** 제목 옆 보라 글자 (예: 직무, 자격증/학력) */
  badge?: string;
  /** 제목 아래 작은 글자 (예: 기간) */
  meta?: string;
  body?: string;
};

type Props = {
  cards: EntryCard[];
  /** 옆 패널에서 고치고 있는 카드 — 보라 테두리 */
  selectedId: number | null;
  onEdit: (id: number, trigger: HTMLButtonElement) => void;
  onDelete: (id: number, trigger: HTMLButtonElement) => void;
  onReorder: (ids: number[], movedId: number) => void;
  onMove: (id: number, delta: -1 | 1) => void;
  /** [수정] 버튼 등록 — 패널을 닫은 뒤 포커스를 돌려 줄 때 */
  registerEdit: (id: number) => (node: HTMLButtonElement | null) => void;
};

/**
 * 순서를 바꿀 수 있는 카드 목록 (시안 v2-15) — 손잡이(⋮⋮) 끌기·키보드, [위로]·[아래로](WCAG 2.5.7),
 * 카드마다 [수정]·[삭제]. 프로젝트 표와 같은 SortableList를 쓴다.
 */
export default function EntryCardList({ cards, ...rest }: Props) {
  const ids = cards.map((card) => card.id);
  const titleOf = (id: number) => cards.find((card) => card.id === id)?.title ?? '';

  return (
    <ol className={styles.list}>
      <SortableList ids={ids} getLabel={titleOf} onReorder={rest.onReorder}>
        {cards.map((card, index) => (
          <EntryCardItem
            key={card.id}
            card={card}
            isFirst={index === 0}
            isLast={index === cards.length - 1}
            {...rest}
          />
        ))}
      </SortableList>
    </ol>
  );
}

type ItemProps = Omit<Props, 'cards' | 'onReorder'> & {
  card: EntryCard;
  isFirst: boolean;
  isLast: boolean;
};

function EntryCardItem({
  card,
  isFirst,
  isLast,
  selectedId,
  onEdit,
  onDelete,
  onMove,
  registerEdit,
}: ItemProps) {
  const { setNodeRef, style, isDragging, handleRef, handleProps } = useSortableItem(card.id);
  const selected = selectedId === card.id;
  const classes = [styles.card, selected && styles.selected, isDragging && styles.dragging]
    .filter(Boolean)
    .join(' ');

  return (
    <li ref={setNodeRef} style={style} className={classes}>
      <div className={styles.order}>
        <button
          ref={handleRef}
          type="button"
          className={styles.handle}
          aria-label={`${card.title} 순서 옮기기`}
          {...handleProps}
        >
          <span aria-hidden="true">⋮⋮</span>
        </button>
        <span className={styles.arrows}>
          <button
            type="button"
            className={styles.arrow}
            aria-label={`${card.title} 위로`}
            aria-disabled={isFirst || undefined}
            onClick={() => onMove(card.id, -1)}
          >
            <span aria-hidden="true">▲</span>
          </button>
          <button
            type="button"
            className={styles.arrow}
            aria-label={`${card.title} 아래로`}
            aria-disabled={isLast || undefined}
            onClick={() => onMove(card.id, 1)}
          >
            <span aria-hidden="true">▼</span>
          </button>
        </span>
      </div>

      <div className={styles.content}>
        <h3 className={styles.titleRow}>
          <span className={styles.title}>{card.title}</span>
          {card.badge && <span className={styles.badge}>{card.badge}</span>}
          {selected && <span className="sr-only"> (수정 중)</span>}
        </h3>
        {card.meta && <p className={styles.meta}>{card.meta}</p>}
        {card.body && <p className={styles.body}>{card.body}</p>}
      </div>

      <div className={styles.actions}>
        <button
          ref={registerEdit(card.id)}
          type="button"
          className={styles.edit}
          aria-haspopup="dialog"
          onClick={(event) => onEdit(card.id, event.currentTarget)}
        >
          수정<span className="sr-only"> {card.title}</span>
        </button>
        <button
          type="button"
          className={styles.delete}
          onClick={(event) => onDelete(card.id, event.currentTarget)}
        >
          삭제<span className="sr-only"> {card.title}</span>
        </button>
      </div>
    </li>
  );
}
