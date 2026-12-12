import { describe, expect, it } from 'vitest';
import { cursorState } from './cursorState';

/** closest·matches만 흉내 내는 작은 가짜 요소 (Vitest는 브라우저 없이 돈다) */
type Fake = { sel: string[]; disabled?: boolean; parent?: Fake };

function el(f: Fake): Element {
  const self = {
    closest(selector: string): Element | null {
      const parts = selector.split(',').map((s) => s.trim());
      let node: Fake | undefined = f;
      while (node) {
        if (node.sel.some((s) => parts.includes(s))) return el(node);
        node = node.parent;
      }
      return null;
    },
    matches(): boolean {
      return Boolean(f.disabled);
    },
  };
  return self as unknown as Element;
}

describe('cursorState', () => {
  it('아무것도 없으면 평소', () => {
    expect(cursorState(null)).toBe('default');
    expect(cursorState(el({ sel: ['p'] }))).toBe('default');
  });

  it('링크·버튼 안이면 link', () => {
    expect(cursorState(el({ sel: ['span'], parent: { sel: ['a[href]'] } }))).toBe('link');
    expect(cursorState(el({ sel: ['button'] }))).toBe('link');
  });

  it('data-cursor="view"가 링크보다 우선', () => {
    const row = { sel: ['a[href]', '[data-cursor="view"]'] };
    expect(cursorState(el({ sel: ['span'], parent: row }))).toBe('view');
  });

  it('비활성 버튼은 평소', () => {
    expect(cursorState(el({ sel: ['button'], disabled: true }))).toBe('default');
  });
});
