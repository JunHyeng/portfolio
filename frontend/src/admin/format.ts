/**
 * 서버 시각(시간대 없는 LocalDateTime 글자, 예: "2026-12-13T19:40:25.521986")을 화면용으로.
 * Date로 바꾸면 브라우저 시간대로 다시 계산돼 어긋날 수 있어 글자 그대로 자른다.
 * (서버 시각은 한국 시간 기준 — 운영 서버 시간대는 T15 배포 때 맞춤, 9-2)
 */
const PATTERN = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/;

/** "2026-12-13 19:40" (형식이 다르면 그대로) */
export function formatDateTime(value: string): string {
  const m = PATTERN.exec(value);
  return m ? `${m[1]}-${m[2]}-${m[3]} ${m[4]}:${m[5]}` : value;
}

/** "2026-12-13" */
export function formatDate(value: string): string {
  const m = PATTERN.exec(value);
  return m ? `${m[1]}-${m[2]}-${m[3]}` : value;
}

/** "19:40" */
export function formatTime(value: string): string {
  const m = PATTERN.exec(value);
  return m ? `${m[4]}:${m[5]}` : value;
}

/** 응답 시간 — 1초 미만은 "0.2초", 그 이상은 "3초" */
export function formatSeconds(ms: number): string {
  if (ms < 1000) return `${Math.max(0.1, Math.round(ms / 100) / 10)}초`;
  return `${Math.round(ms / 1000)}초`;
}
