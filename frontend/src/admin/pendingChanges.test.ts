import { describe, expect, it } from 'vitest';
import { createPendingStore } from './pendingChanges';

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
    setItem: (key, value) => void map.set(key, value),
  };
}

describe('반영 안 된 변경 목록', () => {
  it('순서 변경은 여러 번 해도 한 줄', () => {
    const store = createPendingStore(() => memoryStorage());
    store.addOrder();
    store.addOrder();
    expect(store.list().map((c) => c.label)).toEqual(['순서 변경']);
  });

  it('공개 토글을 처음 값으로 되돌리면 목록에서 빠진다', () => {
    const store = createPendingStore(() => memoryStorage());
    store.addVisibility(3, 'Draft Project', false, true);
    expect(store.list().map((c) => c.label)).toEqual(['Draft Project 공개']);
    store.addVisibility(3, 'Draft Project', true, false);
    expect(store.list()).toEqual([]);
  });

  it('삭제하면 같은 프로젝트의 공개 토글 기록은 빠지고, clear로 비운다', () => {
    const storage = memoryStorage();
    const store = createPendingStore(() => storage);
    store.addVisibility(1, 'A', true, false);
    store.addDelete(1, 'A');
    expect(store.list().map((c) => c.label)).toEqual(['A 삭제']);
    // 새로고침(새 store)해도 남아 있다
    expect(createPendingStore(() => storage).list()).toHaveLength(1);
    store.clear();
    expect(store.list()).toEqual([]);
    expect(storage.getItem('akin-admin-pending')).toBeNull();
  });

  it('수정은 프로젝트마다 한 줄(새 제목으로), 삭제하면 수정 기록도 빠진다', () => {
    const store = createPendingStore(() => memoryStorage());
    store.addEdit(2, 'Old');
    store.addEdit(2, 'New');
    expect(store.list().map((c) => c.label)).toEqual(['New 수정']);
    store.addDelete(2, 'New');
    expect(store.list().map((c) => c.label)).toEqual(['New 삭제']);
  });

  it('바뀌면 구독자에게 알린다', () => {
    const store = createPendingStore(() => memoryStorage());
    let calls = 0;
    const off = store.subscribe(() => calls++);
    store.addOrder();
    off();
    store.addOrder();
    expect(calls).toBe(1);
  });
});
