/** 그래프 눈금 계산 (TA-5) — 화면 없이 테스트할 수 있게 분리 */

/** 0부터 시작하는 보기 좋은 눈금: 가장 큰 값을 덮는 1·2·5 × 10ⁿ 간격 4칸 */
export function niceTicks(max: number, count = 4): number[] {
  if (max <= 0) return Array.from({ length: count + 1 }, (_, i) => i);
  const raw = max / count;
  const power = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * power).find((s) => s >= raw) ?? 10 * power;
  const niceStep = step < 1 ? 1 : step;
  return Array.from({ length: count + 1 }, (_, i) => Math.round(i * niceStep * 100) / 100);
}

/**
 * x축에 글자를 붙일 위치 — 글자가 겹치지 않게 너비에 맞춰 고르게 고르고 마지막 날은 꼭 넣는다.
 * @param length 점 개수
 * @param width  그래프 안쪽 너비(px)
 * @param minGap 글자 사이 최소 간격(px)
 */
export function xLabelIndexes(length: number, width: number, minGap = 64): number[] {
  if (length <= 1) return length === 1 ? [0] : [];
  const fit = Math.max(2, Math.floor(width / minGap));
  const step = Math.max(1, Math.ceil((length - 1) / (fit - 1)));
  const indexes: number[] = [];
  for (let i = 0; i < length; i += step) indexes.push(i);
  const last = length - 1;
  if (indexes[indexes.length - 1] !== last) {
    // 마지막 날 바로 앞 글자가 너무 가까우면 빼고 마지막 날을 넣는다
    if (last - indexes[indexes.length - 1] < step / 2) indexes.pop();
    indexes.push(last);
  }
  return indexes;
}
