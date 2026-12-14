import { useId, useLayoutEffect, useRef, useState, type PointerEvent } from 'react';
import type { StatsDay } from '../api/stats';
import { niceTicks, xLabelIndexes } from './chartScale';
import { formatCount, shortDate, shortDateWithDay } from './statsMath';
import styles from './TrendChart.module.css';

type Props = { daily: StatsDay[]; height?: number };

const PAD = { top: 12, right: 16, bottom: 32, left: 44 };

/** 감싼 요소의 너비(px) — 창 크기가 바뀌면 다시 잼 */
function useWidth() {
  const ref = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  useLayoutEffect(() => {
    const element = ref.current;
    if (!element) return;
    const measure = () => setWidth(element.clientWidth);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  return [ref, width] as const;
}

/**
 * 날짜별 방문(보라 실선 + 아래 채움)·페이지 조회(청록 점선) 선 그래프 (TA-5, dataviz 지침).
 * 같은 내용은 옆의 표·요약 문장이 맡으므로 그래프는 화면 읽기 프로그램에서 숨김(aria-hidden, 3-10 6장).
 * 마우스·터치를 올리면 세로선 + 그날 숫자 말풍선. 그려지는 애니메이션 없음.
 */
export default function TrendChart({ daily, height = 300 }: Props) {
  const [boxRef, width] = useWidth();
  const [hover, setHover] = useState<number | null>(null);
  const gradientId = useId();

  const innerWidth = Math.max(0, width - PAD.left - PAD.right);
  const innerHeight = height - PAD.top - PAD.bottom;
  const max = Math.max(0, ...daily.map((day) => Math.max(day.views, day.visits)));
  const ticks = niceTicks(max);
  const top = ticks[ticks.length - 1];
  const x = (i: number) =>
    PAD.left + (daily.length <= 1 ? innerWidth / 2 : (i / (daily.length - 1)) * innerWidth);
  const y = (value: number) => PAD.top + innerHeight - (value / top) * innerHeight;

  const line = (key: 'visits' | 'views') =>
    daily
      .map((day, i) => `${i === 0 ? 'M' : 'L'}${x(i).toFixed(1)},${y(day[key]).toFixed(1)}`)
      .join('');
  const visitsLine = line('visits');
  const area =
    daily.length > 1 ? `${visitsLine}L${x(daily.length - 1)},${y(0)}L${x(0)},${y(0)}Z` : '';

  const onMove = (event: PointerEvent<SVGRectElement>) => {
    const left = event.currentTarget.getBoundingClientRect().left;
    const ratio = (event.clientX - left) / Math.max(1, innerWidth);
    setHover(Math.min(daily.length - 1, Math.max(0, Math.round(ratio * (daily.length - 1)))));
  };

  const hovered = hover === null ? null : daily[hover];
  const last = daily.length - 1;

  return (
    <div ref={boxRef} className={styles.box} style={{ height }} aria-hidden="true">
      {width > 0 && daily.length > 0 && (
        <svg width={width} height={height} className={styles.svg}>
          <defs>
            <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="var(--chart-visits)" stopOpacity="0.32" />
              <stop offset="1" stopColor="var(--chart-visits)" stopOpacity="0" />
            </linearGradient>
          </defs>

          {ticks.map((tick) => (
            <g key={tick}>
              <line
                className={styles.grid}
                x1={PAD.left}
                x2={width - PAD.right}
                y1={y(tick)}
                y2={y(tick)}
              />
              <text
                className={styles.axis}
                x={PAD.left - 10}
                y={y(tick)}
                textAnchor="end"
                dominantBaseline="middle"
              >
                {formatCount(tick)}
              </text>
            </g>
          ))}
          {xLabelIndexes(daily.length, innerWidth).map((i) => (
            <text
              key={i}
              className={styles.axis}
              x={x(i)}
              y={height - 8}
              textAnchor={
                i === 0 && daily.length > 1
                  ? 'start'
                  : i === last && daily.length > 1
                    ? 'end'
                    : 'middle'
              }
            >
              {shortDate(daily[i].date)}
            </text>
          ))}

          {area && <path d={area} fill={`url(#${gradientId})`} />}
          <path d={line('views')} className={styles.views} />
          <path d={visitsLine} className={styles.visits} />
          <circle className={styles.dot} cx={x(last)} cy={y(daily[last].visits)} r={4} />

          {hovered && hover !== null && (
            <g>
              <line className={styles.cross} x1={x(hover)} x2={x(hover)} y1={PAD.top} y2={y(0)} />
              <circle className={styles.dotViews} cx={x(hover)} cy={y(hovered.views)} r={4} />
              <circle className={styles.dot} cx={x(hover)} cy={y(hovered.visits)} r={4} />
            </g>
          )}
          {/* 점보다 넓은 마우스 영역 — 가장 가까운 날을 고름 */}
          <rect
            className={styles.hit}
            x={PAD.left}
            y={PAD.top}
            width={innerWidth}
            height={innerHeight}
            onPointerMove={onMove}
            onPointerDown={onMove}
            onPointerLeave={() => setHover(null)}
          />
        </svg>
      )}

      {hovered && hover !== null && (
        <div
          className={styles.tooltip}
          style={{
            left: Math.min(Math.max(x(hover), 90), width - 90),
            top: Math.max(PAD.top, y(Math.max(hovered.views, hovered.visits)) - 12),
          }}
        >
          <span className={styles.tipDate}>{shortDateWithDay(hovered.date)}</span>
          <strong>
            방문 {formatCount(hovered.visits)} · 조회 {formatCount(hovered.views)}
          </strong>
          <span className={styles.tipSub}>순방문자 {formatCount(hovered.visitors)} (추정)</span>
        </div>
      )}
    </div>
  );
}
