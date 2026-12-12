import { beforeEach, describe, expect, it, vi } from 'vitest';
import { releaseIntro, resetIntroSignalForTest, whenIntroReleased } from './introSignal';

describe('introSignal', () => {
  beforeEach(() => resetIntroSignalForTest());

  it('신호 전에는 기다렸다가, 신호가 오면 한 번 실행한다', () => {
    const callback = vi.fn();
    whenIntroReleased(callback);
    expect(callback).not.toHaveBeenCalled();

    releaseIntro();
    releaseIntro(); // 두 번 보내도 한 번만
    expect(callback).toHaveBeenCalledTimes(1);
  });

  it('이미 신호가 왔으면 바로 실행한다', () => {
    releaseIntro();
    const callback = vi.fn();
    whenIntroReleased(callback);
    expect(callback).toHaveBeenCalledTimes(1);
  });

  it('취소하면 신호가 와도 실행하지 않는다', () => {
    const callback = vi.fn();
    const cancel = whenIntroReleased(callback);
    cancel();
    releaseIntro();
    expect(callback).not.toHaveBeenCalled();
  });
});
