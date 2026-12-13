import { describe, expect, it } from 'vitest';
import { formatDate, formatDateTime, formatSeconds, formatTime } from './format';

describe('관리자 시각 표시', () => {
  const value = '2026-12-13T19:40:25.521986';

  it('서버 시각 글자를 시간대 계산 없이 그대로 자른다', () => {
    expect(formatDateTime(value)).toBe('2026-12-13 19:40');
    expect(formatDate(value)).toBe('2026-12-13');
    expect(formatTime(value)).toBe('19:40');
    expect(formatDateTime('2026-01-02T03:04')).toBe('2026-01-02 03:04');
  });

  it('형식이 다르면 그대로 둔다', () => {
    expect(formatDateTime('어제')).toBe('어제');
  });

  it('응답 시간: 1초 미만은 소수 한 자리, 그 이상은 초', () => {
    expect(formatSeconds(180)).toBe('0.2초');
    expect(formatSeconds(20)).toBe('0.1초');
    expect(formatSeconds(980)).toBe('1초');
    expect(formatSeconds(34_400)).toBe('34초');
  });
});
