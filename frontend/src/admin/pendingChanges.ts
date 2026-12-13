import { useSyncExternalStore } from 'react';

/**
 * "아직 사이트에 반영 안 된 변경" 목록 (시안 v2-13 아래 안내 줄).
 * 저장은 바로 서버에 되지만 사용자 화면은 [사이트에 반영]을 눌러야 다시 만들어진다(1-8 "저장과 반영 분리").
 * 이 탭에서 한 변경만 기억한다 — sessionStorage (탭을 닫으면 사라짐, 9-2).
 * 반영 요청이 성공하면 비운다 (usePublish).
 */

const KEY = 'akin-admin-pending';

export type PendingChange = {
  /** 같은 대상의 변경은 하나로 합친다 (예: visibility:3) */
  key: string;
  /** 화면에 보일 짧은 설명 (예: "Draft Project 비공개") */
  label: string;
  /** 공개 토글: 처음 값 — 다시 처음 값으로 돌리면 목록에서 뺀다 */
  from?: boolean;
};

export type PendingStore = {
  list(): PendingChange[];
  /** 순서 변경 (한 번만 남김) */
  addOrder(): void;
  /** 공개 토글 — before: 바꾸기 전 값, after: 바꾼 값 */
  addVisibility(id: number, title: string, before: boolean, after: boolean): void;
  /** 내용 수정 (공개된 프로젝트만 — 비공개는 사이트에 안 보이므로 부르는 쪽에서 거름). 제목이 바뀌면 새 제목으로 */
  addEdit(id: number, title: string): void;
  /** 삭제 — 같은 프로젝트의 공개 토글 기록은 뺀다 */
  addDelete(id: number, title: string): void;
  /** 프로젝트 말고 한 화면 단위 변경 (예: key 'profile', label '프로필 수정') — 같은 key는 한 줄 */
  addSection(key: string, label: string): void;
  clear(): void;
  subscribe(listener: () => void): () => void;
};

export function createPendingStore(getStorage: () => Storage | null): PendingStore {
  const listeners = new Set<() => void>();
  let cache: PendingChange[] | null = null;

  const read = (): PendingChange[] => {
    if (cache) return cache;
    try {
      const parsed: unknown = JSON.parse(getStorage()?.getItem(KEY) ?? '[]');
      cache = Array.isArray(parsed) ? (parsed as PendingChange[]) : [];
    } catch {
      cache = [];
    }
    return cache;
  };

  const write = (next: PendingChange[]) => {
    cache = next;
    try {
      if (next.length === 0) getStorage()?.removeItem(KEY);
      else getStorage()?.setItem(KEY, JSON.stringify(next));
    } catch {
      // 저장소를 못 써도 이 화면에서는 계속 보인다
    }
    listeners.forEach((listener) => listener());
  };

  const without = (key: string) => read().filter((change) => change.key !== key);

  return {
    list: read,
    addOrder() {
      if (read().some((change) => change.key === 'order')) return;
      write([...read(), { key: 'order', label: '순서 변경' }]);
    },
    addVisibility(id, title, before, after) {
      const key = `visibility:${id}`;
      const from = read().find((change) => change.key === key)?.from ?? before;
      if (from === after) {
        write(without(key));
        return;
      }
      write([...without(key), { key, label: `${title} ${after ? '공개' : '비공개'}`, from }]);
    },
    addEdit(id, title) {
      const key = `edit:${id}`;
      write([...without(key), { key, label: `${title} 수정` }]);
    },
    addDelete(id, title) {
      const others = without(`visibility:${id}`).filter((change) => change.key !== `edit:${id}`);
      write([...others, { key: `delete:${id}`, label: `${title} 삭제` }]);
    },
    addSection(key, label) {
      write([...without(key), { key, label }]);
    },
    clear() {
      if (read().length > 0) write([]);
    },
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
}

export const pendingStore = createPendingStore(() =>
  typeof window === 'undefined' ? null : window.sessionStorage,
);

/** 반영 안 된 변경 목록 (바뀌면 다시 그림) */
export function usePendingChanges(): PendingChange[] {
  return useSyncExternalStore(pendingStore.subscribe, pendingStore.list, pendingStore.list);
}
