// 인트로 커튼(I-02)을 이번에 보여 줄지 정하는 규칙 — 세션당 1회, 모션 축소면 생략
export const INTRO_SEEN_KEY = 'introSeen';

type StorageLike = Pick<Storage, 'getItem' | 'setItem'>;

/** 이미 봤거나(같은 탭 세션) 모션 축소 설정이면 false */
export function shouldPlayIntro(storage: StorageLike | undefined, reducedMotion: boolean): boolean {
  if (reducedMotion) return false;
  try {
    return storage?.getItem(INTRO_SEEN_KEY) !== '1';
  } catch {
    // 사파리 개인정보 보호 모드 등에서 저장소 접근이 막히면 그냥 보여 준다
    return true;
  }
}

/** 본 것으로 기록 — 새로고침해도 다시 나오지 않게 */
export function markIntroSeen(storage: StorageLike | undefined): void {
  try {
    storage?.setItem(INTRO_SEEN_KEY, '1');
  } catch {
    // 기록 실패는 무시 (다음에 한 번 더 보일 뿐)
  }
}

/** 브라우저 sessionStorage (접근이 막히면 undefined) */
export function sessionStore(): StorageLike | undefined {
  try {
    return window.sessionStorage;
  } catch {
    return undefined;
  }
}
