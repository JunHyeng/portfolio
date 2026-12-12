import { beforeEach, describe, expect, it } from 'vitest';
import { releaseIntro, resetIntroSignalForTest } from '../intro/introSignal';
import {
  holdPage,
  releasePage,
  resetPageSignalForTest,
  whenPageShown,
  whenPageVisible,
} from './pageSignal';
import { transitionTarget, type AnchorInfo, type ClickInfo } from './transitionTarget';

const click: ClickInfo = {
  button: 0,
  defaultPrevented: false,
  metaKey: false,
  ctrlKey: false,
  shiftKey: false,
  altKey: false,
};
const here = { origin: 'http://localhost:5173', pathname: '/' };
const a = (href: string, extra: Partial<AnchorInfo> = {}): AnchorInfo => ({
  href: new URL(href, here.origin).href,
  target: '',
  hasDownload: false,
  ...extra,
});

describe('transitionTarget', () => {
  it('사이트 안 다른 페이지면 주소', () => {
    expect(transitionTarget(click, a('/about'), here)).toBe('/about');
    expect(transitionTarget(click, a('/projects/x?y=1#z'), here)).toBe('/projects/x?y=1#z');
  });

  it('브라우저에 맡기는 경우는 null', () => {
    expect(transitionTarget(click, null, here)).toBeNull();
    expect(transitionTarget({ ...click, ctrlKey: true }, a('/about'), here)).toBeNull();
    expect(transitionTarget({ ...click, button: 1 }, a('/about'), here)).toBeNull();
    expect(transitionTarget({ ...click, defaultPrevented: true }, a('/about'), here)).toBeNull();
    expect(transitionTarget(click, a('/about', { target: '_blank' }), here)).toBeNull();
    expect(transitionTarget(click, a('/cv.pdf', { hasDownload: true }), here)).toBeNull();
    expect(transitionTarget(click, a('https://github.com'), here)).toBeNull();
    expect(transitionTarget(click, a('mailto:a@b.c'), here)).toBeNull();
    expect(transitionTarget(click, a('/#works'), here)).toBeNull(); // 같은 페이지 안
    expect(transitionTarget(click, a('/admin/login'), here)).toBeNull();
  });
});

describe('pageSignal', () => {
  beforeEach(() => {
    resetPageSignalForTest();
    resetIntroSignalForTest();
  });

  it('잡혀 있지 않으면 바로 실행', () => {
    let ran = 0;
    whenPageShown(() => ran++);
    expect(ran).toBe(1);
  });

  it('잡혀 있으면 풀릴 때 실행, 취소하면 안 함', () => {
    let ran = 0;
    holdPage();
    whenPageShown(() => ran++);
    const cancel = whenPageShown(() => (ran += 10));
    cancel();
    expect(ran).toBe(0);
    releasePage();
    expect(ran).toBe(1);
  });

  it('whenPageVisible은 인트로와 전환 둘 다 기다림', () => {
    let ran = 0;
    holdPage();
    whenPageVisible(() => ran++);
    releaseIntro();
    expect(ran).toBe(0);
    releasePage();
    expect(ran).toBe(1);
  });
});
