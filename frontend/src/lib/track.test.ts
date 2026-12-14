import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  NO_TRACK_KEY,
  TRACK_ENTERED_KEY,
  TRACK_REF_KEY,
  isTrackablePath,
  markAdminBrowser,
  normalizeRef,
  referrerOrigin,
  resetTrackMemoryForTest,
  trackPageView,
  type TrackEnv,
} from './track';

const ORIGIN = 'https://akin.vercel.app';
const TRACK_URL = 'https://api.example.com/api/public/track';

/** 메모리 저장소 (sessionStorage·localStorage 대신) */
function memoryStorage(): Storage {
  const data = new Map<string, string>();
  return {
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => void data.set(key, value),
    removeItem: (key) => void data.delete(key),
    clear: () => data.clear(),
    key: () => null,
    get length() {
      return data.size;
    },
  };
}

function setup(overrides: Partial<TrackEnv> = {}) {
  const beacon = vi.fn<(url: string, body: string) => boolean>(() => true);
  const env: TrackEnv = {
    url: TRACK_URL,
    dev: false,
    beacon,
    webdriver: false,
    session: memoryStorage(),
    local: memoryStorage(),
    referrer: '',
    ...overrides,
  };
  const visit = (pathname: string, search = '') => trackPageView({ pathname, search }, ORIGIN, env);
  const sent = () => beacon.mock.calls.map(([, body]) => JSON.parse(body) as unknown);
  return { env, beacon, visit, sent };
}

beforeEach(() => resetTrackMemoryForTest());

describe('trackPageView', () => {
  it('첫 페이지는 entry true, 다음 페이지부터 false — sendBeacon에 JSON 글자로', () => {
    const { beacon, visit, sent } = setup();

    visit('/');
    visit('/projects/akin-portfolio');

    expect(beacon).toHaveBeenCalledTimes(2);
    expect(beacon.mock.calls[0][0]).toBe(TRACK_URL);
    expect(typeof beacon.mock.calls[0][1]).toBe('string'); // 문자열 → text/plain, 미리 확인 없음
    expect(sent()).toEqual([
      { path: '/', entry: true },
      { path: '/projects/akin-portfolio', entry: false },
    ]);
  });

  it('새로고침해도 같은 탭이면 entry false (sessionStorage에 표시)', () => {
    const { env, visit, sent } = setup();
    visit('/');
    resetTrackMemoryForTest(); // 페이지를 다시 읽은 것처럼 메모리만 비움

    visit('/about');

    expect(env.session?.getItem(TRACK_ENTERED_KEY)).toBe('1');
    expect(sent()[1]).toEqual({ path: '/about', entry: false });
  });

  it('다른 사이트에서 왔으면 첫 페이지에만 origin만 보낸다', () => {
    const { visit, sent } = setup({ referrer: 'https://www.google.com/search?q=이준형' });

    visit('/');
    visit('/about');

    expect(sent()).toEqual([
      { path: '/', entry: true, referrer: 'https://www.google.com' },
      { path: '/about', entry: false },
    ]);
  });

  it('?ref는 소문자로, 그 탭 동안 이후 페이지에도 붙는다 — 처음 값이 그대로', () => {
    const { env, visit, sent } = setup();

    visit('/', '?ref=Toss&utm=x');
    visit('/projects');
    visit('/about', '?ref=kakao');

    expect(env.session?.getItem(TRACK_REF_KEY)).toBe('toss');
    expect(sent()).toEqual([
      { path: '/', entry: true, ref: 'toss' },
      { path: '/projects', entry: false, ref: 'toss' },
      { path: '/about', entry: false, ref: 'toss' },
    ]);
  });

  it('규칙에 안 맞는 ref는 버린다', () => {
    const { visit, sent } = setup();

    visit('/', '?ref=토스');

    expect(sent()).toEqual([{ path: '/', entry: true }]);
  });

  it.each([
    ['개발 환경', { dev: true }],
    ['VITE_TRACK_URL 없음', { url: undefined }],
    ['sendBeacon 없음', { beacon: undefined }],
    ['자동화 브라우저', { webdriver: true }],
  ] as const)('%s이면 보내지 않는다', (_name, overrides) => {
    const { beacon, visit } = setup(overrides);

    expect(visit('/')).toBeNull();
    expect(beacon).not.toHaveBeenCalled();
  });

  it('관리자 브라우저(로그인한 적 있음)는 보내지 않는다', () => {
    const { env, beacon, visit } = setup();
    markAdminBrowser(env.local);

    expect(env.local?.getItem(NO_TRACK_KEY)).toBe('1');
    expect(visit('/')).toBeNull();
    expect(beacon).not.toHaveBeenCalled();
  });

  it('/admin·404 주소는 보내지 않고 entry도 쓰지 않는다', () => {
    const { visit, sent } = setup();

    visit('/admin');
    visit('/admin/projects');
    visit('/no-such-page');
    visit('/about');

    expect(sent()).toEqual([{ path: '/about', entry: true }]);
  });

  it('저장소가 막혀도 동작하고, 같은 페이지 읽기 안에서는 첫 페이지만 entry', () => {
    const blocked: Storage = {
      ...memoryStorage(),
      getItem: () => {
        throw new Error('blocked');
      },
      setItem: () => {
        throw new Error('blocked');
      },
    };
    const { visit, sent } = setup({ session: blocked, local: blocked });

    visit('/', '?ref=toss');
    visit('/about');

    expect(sent()).toEqual([
      { path: '/', entry: true, ref: 'toss' },
      { path: '/about', entry: false, ref: 'toss' },
    ]);
  });

  it('sendBeacon이 예외를 던져도 화면으로 번지지 않는다', () => {
    const { visit } = setup({
      beacon: () => {
        throw new Error('quota');
      },
    });

    expect(() => visit('/')).not.toThrow();
  });
});

describe('규칙 함수', () => {
  it('isTrackablePath — 서버와 같은 사이트 경로만', () => {
    for (const path of ['/', '/about', '/projects', '/contact', '/projects/akin-portfolio']) {
      expect(isTrackablePath(path)).toBe(true);
    }
    for (const path of [
      '',
      '/admin',
      '/about/',
      '/projects/',
      '/projects/A',
      '/projects/a--b',
      '/x',
    ]) {
      expect(isTrackablePath(path)).toBe(false);
    }
  });

  it('normalizeRef — 소문자, 영문·숫자·- 50자', () => {
    expect(normalizeRef(' Toss ')).toBe('toss');
    expect(normalizeRef('kakao-bank-2026')).toBe('kakao-bank-2026');
    expect(normalizeRef('a'.repeat(51))).toBeNull();
    expect(normalizeRef('toss<script>')).toBeNull();
    expect(normalizeRef(null)).toBeNull();
  });

  it('referrerOrigin — 다른 사이트의 origin만, 같은 사이트·http(s) 아님·형식 틀림은 없음', () => {
    expect(referrerOrigin('https://www.google.com/search?q=1', ORIGIN)).toBe(
      'https://www.google.com',
    );
    expect(referrerOrigin(`${ORIGIN}/about`, ORIGIN)).toBeUndefined();
    expect(referrerOrigin('android-app://com.google.android.gm/', ORIGIN)).toBeUndefined();
    expect(referrerOrigin('not a url', ORIGIN)).toBeUndefined();
    expect(referrerOrigin('', ORIGIN)).toBeUndefined();
  });
});
