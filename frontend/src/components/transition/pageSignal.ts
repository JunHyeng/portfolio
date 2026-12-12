import { whenIntroReleased } from '../intro/introSignal';

// 페이지 전환 커튼(I-10)이 덮고 있는 동안 새 페이지의 등장 애니메이션을 붙잡아 두는 신호.
// 커튼 뒤에서 리빌이 다 끝나 버리지 않게, 걷히기 시작할 때 풀어 준다.
// 인트로 신호(introSignal)와 달리 전환할 때마다 다시 잡힌다.

let holding = false;
const waiting = new Set<() => void>();

/** 커튼이 덮기 시작할 때 — 이제부터 등록되는 등장 애니메이션은 기다림 */
export function holdPage(): void {
  holding = true;
}

/** 커튼이 걷히기 시작할 때 — 기다리던 것 모두 실행 */
export function releasePage(): void {
  holding = false;
  const list = [...waiting];
  waiting.clear();
  list.forEach((callback) => callback());
}

/** 잡혀 있지 않으면 바로, 잡혀 있으면 풀릴 때 실행. 돌려주는 함수로 취소 */
export function whenPageShown(callback: () => void): () => void {
  if (!holding) {
    callback();
    return () => {};
  }
  waiting.add(callback);
  return () => {
    waiting.delete(callback);
  };
}

/**
 * 페이지 등장 애니메이션의 시작 신호: 인트로 커튼이 열리고 + 전환 커튼이 걷힐 때.
 * Hero·SplitHeading·Contact가 이걸 기다린다. 돌려주는 함수로 취소 (컴포넌트가 사라질 때)
 */
export function whenPageVisible(callback: () => void): () => void {
  let cancelShown = () => {};
  const cancelIntro = whenIntroReleased(() => {
    cancelShown = whenPageShown(callback);
  });
  return () => {
    cancelIntro();
    cancelShown();
  };
}

/** 테스트 전용: 처음 상태로 */
export function resetPageSignalForTest(): void {
  holding = false;
  waiting.clear();
}
