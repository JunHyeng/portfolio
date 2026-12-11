import { describe, expect, it } from 'vitest';
import { INTRO_SEEN_KEY, markIntroSeen, shouldPlayIntro } from './introGate';

function memoryStorage() {
  const map = new Map<string, string>();
  return {
    getItem: (key: string) => map.get(key) ?? null,
    setItem: (key: string, value: string) => void map.set(key, value),
  };
}

describe('shouldPlayIntro', () => {
  it('처음이면 보여 준다', () => {
    expect(shouldPlayIntro(memoryStorage(), false)).toBe(true);
  });

  it('한 번 본 뒤에는 보여 주지 않는다', () => {
    const storage = memoryStorage();
    markIntroSeen(storage);
    expect(storage.getItem(INTRO_SEEN_KEY)).toBe('1');
    expect(shouldPlayIntro(storage, false)).toBe(false);
  });

  it('모션 축소 설정이면 생략한다', () => {
    expect(shouldPlayIntro(memoryStorage(), true)).toBe(false);
  });

  it('저장소 접근이 막혀도 에러 없이 보여 준다', () => {
    const blocked = {
      getItem: () => {
        throw new Error('blocked');
      },
      setItem: () => {
        throw new Error('blocked');
      },
    };
    expect(shouldPlayIntro(blocked, false)).toBe(true);
    expect(() => markIntroSeen(blocked)).not.toThrow();
  });
});
