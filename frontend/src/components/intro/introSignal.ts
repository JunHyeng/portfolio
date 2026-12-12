// 인트로 커튼(I-02)이 "열리는 끝부분"에 왔다는 신호 — Hero 리빌(I-03)이 이걸 기다렸다가 시작한다.
// 인트로를 안 보여 주는 경우(이미 봄·모션 축소)에는 RootLayout이 바로 신호를 보낸다.
// 한 번 보내면 끝(페이지를 옮겨 다녀도 다시 기다리지 않음).

let released = false;
const listeners = new Set<() => void>();

/** 신호 보내기 — 여러 번 불러도 처음 한 번만 효과 */
export function releaseIntro(): void {
  if (released) return;
  released = true;
  listeners.forEach((listener) => listener());
  listeners.clear();
}

/**
 * 신호가 오면 callback 실행 (이미 왔으면 바로 실행).
 * 돌려주는 함수를 부르면 기다리기를 취소한다 (컴포넌트가 사라질 때).
 */
export function whenIntroReleased(callback: () => void): () => void {
  if (released) {
    callback();
    return () => {};
  }
  listeners.add(callback);
  return () => {
    listeners.delete(callback);
  };
}

/** 테스트 전용: 처음 상태로 되돌림 */
export function resetIntroSignalForTest(): void {
  released = false;
  listeners.clear();
}
