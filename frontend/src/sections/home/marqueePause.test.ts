import { describe, expect, it } from 'vitest';
import { isMarqueePaused } from './marqueePause';

describe('isMarqueePaused (Q-03 스킬 띠 멈춤)', () => {
  it('아무것도 없으면 흐른다', () => {
    expect(isMarqueePaused({ hover: false, focus: false, choice: null })).toBe(false);
  });

  it('마우스를 올리면 멈춘다 (재생을 골랐어도)', () => {
    expect(isMarqueePaused({ hover: true, focus: false, choice: null })).toBe(true);
    expect(isMarqueePaused({ hover: true, focus: false, choice: 'playing' })).toBe(true);
  });

  it('키보드 포커스가 들어오면 멈추고, 포커스 중 재생을 누르면 흐른다', () => {
    expect(isMarqueePaused({ hover: false, focus: true, choice: null })).toBe(true);
    expect(isMarqueePaused({ hover: false, focus: true, choice: 'playing' })).toBe(false);
  });

  it('멈춤 버튼으로 멈췄으면 포커스가 나가도 계속 멈춘다', () => {
    expect(isMarqueePaused({ hover: false, focus: false, choice: 'paused' })).toBe(true);
  });
});
