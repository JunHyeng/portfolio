import { describe, expect, it, vi } from 'vitest';
import { createTokenStore } from './tokenStore';

/** sessionStorage 대신 쓰는 메모리 저장소 */
function memoryStorage(): Storage {
  const map = new Map<string, string>();
  return {
    get length() {
      return map.size;
    },
    clear: () => map.clear(),
    getItem: (key) => map.get(key) ?? null,
    key: (index) => [...map.keys()][index] ?? null,
    removeItem: (key) => void map.delete(key),
    setItem: (key, value) => void map.set(key, String(value)),
  };
}

function setup() {
  let now = 1_000_000;
  const storage = memoryStorage();
  const store = createTokenStore(
    () => storage,
    () => now,
  );
  return { store, storage, advance: (ms: number) => (now += ms) };
}

describe('tokenStore', () => {
  it('저장한 토큰을 돌려주고 만료 시각을 기억한다', () => {
    const { store } = setup();
    store.save('abc', 7200);

    expect(store.getToken()).toBe('abc');
    expect(store.getExpiresAt()).toBe(1_000_000 + 7_200_000);
  });

  it('만료 30초 전부터는 없는 것으로 보고 지운 뒤 만료 안내를 한 번 준다', () => {
    const { store, storage, advance } = setup();
    store.save('abc', 7200);

    advance(7_200_000 - 31_000);
    expect(store.getToken()).toBe('abc');
    advance(1_000);
    expect(store.getToken()).toBeNull();
    expect(storage.length).toBe(0);
    expect(store.takeExpiredNotice()).toBe(true);
    expect(store.takeExpiredNotice()).toBe(false);
  });

  it('직접 로그아웃하면 만료 안내가 없다', () => {
    const { store } = setup();
    store.save('abc', 7200);
    store.clear(false);

    expect(store.getToken()).toBeNull();
    expect(store.takeExpiredNotice()).toBe(false);
  });

  it('로그인·로그아웃 때 구독자에게 알리고, 이미 비었으면 알리지 않는다', () => {
    const { store } = setup();
    const listener = vi.fn();
    const unsubscribe = store.subscribe(listener);

    store.save('abc', 7200);
    store.clear(true);
    store.clear(true);
    expect(listener).toHaveBeenCalledTimes(2);

    unsubscribe();
    store.save('x', 10);
    expect(listener).toHaveBeenCalledTimes(2);
  });

  it('깨진 값이나 저장소가 없으면 로그인 안 된 것으로', () => {
    const { store, storage } = setup();
    storage.setItem('akin-admin-token', '{broken');
    expect(store.getToken()).toBeNull();

    const noStorage = createTokenStore(() => null);
    noStorage.save('abc', 7200);
    expect(noStorage.getToken()).toBeNull();
  });
});
