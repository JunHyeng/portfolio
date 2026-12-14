import { barPercent, formatCount } from './statsMath';
import styles from './BarTable.module.css';

export type BarRow = { key: string; label: string; value: number };

type Props = {
  /** 표 설명 (화면 읽기 프로그램용 caption) */
  caption: string;
  /** 숫자 칸 머리글 (예: 조회, 방문) */
  valueHeader: string;
  rows: BarRow[];
  /** 막대를 그리지 않고 이름·숫자만 (많이 본 페이지) */
  plain?: boolean;
};

/**
 * 이름 · 막대 · 숫자 한 줄씩 — 막대 그래프를 표로 만든 것이라 같은 숫자를 따로 표로 둘 필요가 없다(3-10 6장).
 * 막대는 장식(aria-hidden), 숫자는 글자로 항상 보임. 막대 길이는 가장 큰 값 기준.
 */
export default function BarTable({ caption, valueHeader, rows, plain = false }: Props) {
  if (rows.length === 0) return <p className={styles.empty}>아직 방문 기록이 없습니다.</p>;
  const max = Math.max(...rows.map((row) => row.value));

  return (
    <table className={styles.table}>
      <caption className="sr-only">{caption}</caption>
      {/* 머리글은 숨김이라 열 너비를 여기서 정함 (table-layout: fixed) */}
      <colgroup>
        <col className={plain ? styles.labelColWide : styles.labelCol} />
        {!plain && <col />}
        <col className={styles.valueCol} />
      </colgroup>
      <thead className="sr-only">
        <tr>
          <th scope="col">이름</th>
          {!plain && <th scope="col">비율</th>}
          <th scope="col">{valueHeader}</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((row) => (
          <tr key={row.key}>
            <th scope="row" className={styles.label}>
              {row.label}
            </th>
            {!plain && (
              <td className={styles.barCell} aria-hidden="true">
                <span className={styles.track}>
                  {row.value > 0 && (
                    <span
                      className={styles.bar}
                      style={{ width: `${barPercent(row.value, max)}%` }}
                    />
                  )}
                </span>
              </td>
            )}
            <td className={styles.value}>{formatCount(row.value)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
