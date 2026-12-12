import { describe, expect, it } from 'vitest';
import {
  headingDepth,
  isExternalUrl,
  isInternalPath,
  remarkHeadingBase,
  type MdNode,
} from './markdownText';

describe('headingDepth', () => {
  it('가장 높은 제목이 base, 나머지는 차이만큼', () => {
    expect(headingDepth(2, 2, 3)).toBe(3);
    expect(headingDepth(3, 2, 3)).toBe(4);
    expect(headingDepth(1, 1, 3)).toBe(3);
  });

  it('h6을 넘지 않음', () => {
    expect(headingDepth(6, 1, 4)).toBe(6);
  });
});

describe('remarkHeadingBase', () => {
  it('트리 안 제목을 base부터 다시 매김 (깊이 차이는 유지)', () => {
    const h1: MdNode = { type: 'heading', depth: 1 };
    const h3: MdNode = { type: 'heading', depth: 3 };
    const tree: MdNode = {
      type: 'root',
      children: [h1, { type: 'blockquote', children: [h3] }],
    };
    remarkHeadingBase(3)()(tree);
    expect(h1.depth).toBe(3);
    expect(h3.depth).toBe(5);
  });
});

describe('링크 종류', () => {
  it('http·https만 외부 (새 창)', () => {
    expect(isExternalUrl('https://github.com')).toBe(true);
    expect(isExternalUrl('HTTP://a.com')).toBe(true);
    expect(isExternalUrl('/projects')).toBe(false);
    expect(isExternalUrl('mailto:a@b.c')).toBe(false);
    expect(isExternalUrl(undefined)).toBe(false);
  });

  it('/로 시작하면 사이트 안 (//는 제외)', () => {
    expect(isInternalPath('/projects/a')).toBe(true);
    expect(isInternalPath('//evil.com')).toBe(false);
    expect(isInternalPath('#top')).toBe(false);
  });
});
