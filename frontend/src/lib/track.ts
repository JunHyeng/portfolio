/**
 * 방문 기록 보내기 (TA-4, docs 1-8 "방문 통계" · 3-9 POST /api/public/track · 3-10 6장)
 * - sendBeacon "보내고 잊기": 응답을 기다리지도 읽지도 않음 → 서버가 자거나 실패해도 화면에 영향 없음
 * - 본문은 문자열(JSON) → 브라우저가 text/plain으로 보내 미리 확인(preflight) 없이 나감
 * - 쿠키 없음. sessionStorage에 ?ref 값과 "이 탭에서 첫 페이지 봤음"만, localStorage에 "관리자 브라우저"만
 * - 보내지 않음: 개발 환경, VITE_TRACK_URL 없음, /admin·사이트에 없는 주소, 관리자 브라우저, 자동화 브라우저(webdriver)
 */

type StorageLike = Pick<Storage, 'getItem' | 'setItem'>;

/** sessionStorage: 이 탭에서 기억하는 ?ref 값 */
export const TRACK_REF_KEY = 'trackRef';
/** sessionStorage: 이 탭에서 첫 페이지를 이미 기록함 → 다음부터 entry false */
export const TRACK_ENTERED_KEY = 'trackEntered';
/** localStorage: 관리자 브라우저 — 이 브라우저는 기록하지 않음 (관리자 로그인 때 표시) */
export const NO_TRACK_KEY = 'noTrack';

const REF_PATTERN = /^[a-z0-9-]{1,50}$/;
/** 서버와 같은 사이트 경로 규칙: /, /about, /projects, /contact, /projects/{slug} */
const SITE_PATH = /^\/(?:about|projects|contact)?$/;
const PROJECT_PATH = /^\/projects\/[a-z0-9]+(?:-[a-z0-9]+)*$/;

export interface TrackEnv {
  /** 기록 API 전체 주소 (VITE_TRACK_URL). 비었으면 끔 */
  url: string | undefined;
  /** 개발 서버(npm run dev)면 true → 끔 */
  dev: boolean;
  beacon: ((url: string, body: string) => boolean) | undefined;
  /** 자동화 브라우저(navigator.webdriver) */
  webdriver: boolean;
  session: StorageLike | undefined;
  local: StorageLike | undefined;
  /** document.referrer (이 페이지로 오기 전 주소) */
  referrer: string;
}

export interface TrackBody {
  path: string;
  entry: boolean;
  referrer?: string;
  ref?: string;
}

/** 소문자로 바꾼 뒤 영문 소문자·숫자·`-` 1~50자만, 아니면 null */
export function normalizeRef(value: string | null | undefined): string | null {
  if (!value) return null;
  const ref = value.trim().toLowerCase();
  return REF_PATTERN.test(ref) ? ref : null;
}

/** 기록할 사이트 경로인지 — 404·/admin 은 보내지 않음 (서버도 400으로 거름) */
export function isTrackablePath(pathname: string): boolean {
  return pathname.length <= 200 && (SITE_PATH.test(pathname) || PROJECT_PATH.test(pathname));
}

/** 다른 사이트에서 왔을 때 그 주소의 origin만 (경로·검색어는 보내지 않음). 같은 사이트·형식 틀림은 undefined */
export function referrerOrigin(referrer: string, currentOrigin: string): string | undefined {
  if (!referrer) return undefined;
  try {
    const { origin, protocol } = new URL(referrer);
    if ((protocol !== 'http:' && protocol !== 'https:') || origin === currentOrigin)
      return undefined;
    return origin;
  } catch {
    return undefined;
  }
}

/** 이번 페이지 기록을 보낼지 — 꺼짐·관리자 브라우저·자동화면 false */
export function isTrackingEnabled(env: TrackEnv): boolean {
  if (env.dev || !env.url || !env.beacon || env.webdriver) return false;
  return safeGet(env.local, NO_TRACK_KEY) !== '1';
}

// 저장소가 막힌 브라우저(사파리 개인정보 보호 모드 등)에서 쓰는 대신 기억 — 이 페이지를 연 동안만
let enteredInMemory = false;
let refInMemory: string | null = null;

/**
 * 페이지 1번 볼 때 1번 부른다. 보낼 본문을 만들고(entry·ref 기억 갱신) sendBeacon으로 보낸다.
 * @returns 보낸 본문, 보내지 않았으면 null
 */
export function trackPageView(
  location: { pathname: string; search: string },
  currentOrigin: string,
  env: TrackEnv,
): TrackBody | null {
  if (!isTrackingEnabled(env) || !isTrackablePath(location.pathname)) return null;

  const ref = rememberRef(new URLSearchParams(location.search).get('ref'), env.session);
  const entry = markEntered(env.session);
  const referrer = entry ? referrerOrigin(env.referrer, currentOrigin) : undefined;

  const body: TrackBody = { path: location.pathname, entry };
  if (referrer) body.referrer = referrer;
  if (ref) body.ref = ref;

  try {
    env.beacon?.(env.url as string, JSON.stringify(body));
  } catch {
    // 보내지 못해도 화면에는 아무 영향 없게 (보내고 잊기)
  }
  return body;
}

/** 관리자 로그인 때 — 이 브라우저는 앞으로 기록하지 않음 (관리자가 자기 사이트를 봐도 숫자에 안 섞이게) */
export function markAdminBrowser(
  local: StorageLike | undefined = browserStorage('localStorage'),
): void {
  try {
    local?.setItem(NO_TRACK_KEY, '1');
  } catch {
    // 저장이 막혀도 로그인은 그대로
  }
}

/** 실제 브라우저 값으로 TrackEnv 만들기 */
export function browserTrackEnv(): TrackEnv {
  const url = (import.meta.env.VITE_TRACK_URL as string | undefined)?.trim();
  return {
    url: url || undefined,
    dev: import.meta.env.DEV,
    beacon:
      typeof navigator.sendBeacon === 'function'
        ? (target, body) => navigator.sendBeacon(target, body)
        : undefined,
    webdriver: navigator.webdriver === true,
    session: browserStorage('sessionStorage'),
    local: browserStorage('localStorage'),
    referrer: document.referrer,
  };
}

/** 처음 들어온 주소의 ?ref를 그 탭 동안 기억 (이미 있으면 그대로). 기억한 값을 돌려줌 */
function rememberRef(fromUrl: string | null, session: StorageLike | undefined): string | null {
  const stored = normalizeRef(safeGet(session, TRACK_REF_KEY)) ?? refInMemory;
  if (stored) return stored;
  const ref = normalizeRef(fromUrl);
  if (ref) {
    refInMemory = ref;
    safeSet(session, TRACK_REF_KEY, ref);
  }
  return ref;
}

/** 이 탭의 첫 페이지면 true (그리고 봤다고 표시) */
function markEntered(session: StorageLike | undefined): boolean {
  if (safeGet(session, TRACK_ENTERED_KEY) === '1' || enteredInMemory) return false;
  enteredInMemory = true;
  safeSet(session, TRACK_ENTERED_KEY, '1');
  return true;
}

function browserStorage(name: 'sessionStorage' | 'localStorage'): StorageLike | undefined {
  try {
    return window[name];
  } catch {
    return undefined;
  }
}

function safeGet(storage: StorageLike | undefined, key: string): string | null {
  try {
    return storage?.getItem(key) ?? null;
  } catch {
    return null;
  }
}

function safeSet(storage: StorageLike | undefined, key: string, value: string): void {
  try {
    storage?.setItem(key, value);
  } catch {
    // 막히면 메모리 값만 씀
  }
}

/** 테스트끼리 메모리 값이 섞이지 않게 (운영 코드에서는 쓰지 않음) */
export function resetTrackMemoryForTest(): void {
  enteredInMemory = false;
  refInMemory = null;
}
