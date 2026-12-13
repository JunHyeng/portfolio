/** 멈춤 버튼으로 사용자가 고른 것. null이면 아직 고르지 않음 */
export type MarqueeChoice = 'paused' | 'playing' | null;

type PauseInput = {
  /** 마우스가 띠 위에 있음 */
  hover: boolean;
  /** 키보드 포커스가 Skills 섹션 안(멈춤 버튼)에 있음 */
  focus: boolean;
  choice: MarqueeChoice;
};

/**
 * Q-03 (KWCAG 6.2.2 / WCAG 2.2.2) — 스킬 띠를 멈출지.
 * - 멈춤 버튼으로 멈췄으면 계속 멈춤
 * - 마우스를 띠 위에 올리면 멈춤 (버튼 위는 띠가 아니라서 해당 없음)
 * - 키보드 포커스가 들어오면 멈춤. 단 포커스 중에 "재생"을 눌렀으면 그 선택을 따름
 */
export function isMarqueePaused({ hover, focus, choice }: PauseInput): boolean {
  if (choice === 'paused') return true;
  if (hover) return true;
  return focus && choice !== 'playing';
}
