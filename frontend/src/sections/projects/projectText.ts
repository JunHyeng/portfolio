import type { Project } from '../../types/content';

/** 번호 두 자리: 1 → "01" */
export function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

/** 기간에서 시작 연도: "2026.12 – 2027.01" → "2026" (없으면 빈 문자열) */
export function startYear(period: string): string {
  return period.match(/\d{4}/)?.[0] ?? '';
}

/**
 * 목록 끝에 붙일 빈 줄 (기획 1-5 빈 상태 표 + 시안 05-projects)
 * 0개: "첫 프로젝트를 만드는 중" / 1~3개: "Next project — in progress" / 4개 이상: 없음
 */
export function emptyRowText(count: number): string | null {
  if (count === 0) return 'First project — in progress';
  if (count <= 3) return 'Next project — in progress';
  return null;
}

/** 목록·상세의 기술 알약: 앞에서 max개 + 나머지 개수 */
export function stackPreview(stack: string[], max = 3): { shown: string[]; rest: number } {
  return { shown: stack.slice(0, max), rest: Math.max(stack.length - max, 0) };
}

/** 다음 프로젝트 (마지막이면 처음으로). 1개뿐이면 null */
export function nextProject(projects: Project[], slug: string): Project | null {
  if (projects.length < 2) return null;
  const i = projects.findIndex((p) => p.slug === slug);
  return projects[(i + 1) % projects.length];
}

/**
 * 마크다운 글머리 목록을 줄 배열로 ("- 항목" / "* 항목").
 * 글머리가 없는 줄도 한 항목으로 둔다. 제대로 된 마크다운 표시는 T6-3 `Markdown`에서.
 */
export function listItems(md: string): string[] {
  return md
    .split('\n')
    .map((line) => line.replace(/^\s*[-*]\s+/, '').trim())
    .filter(Boolean);
}

export type Step = { title: string; body: string };

/**
 * 트러블슈팅 마크다운을 단계 카드로: "### 문제\n내용\n\n### 원인\n..." → [{title, body}, ...]
 * "###" 제목이 없으면 전체를 한 단계로.
 */
export function troubleSteps(md: string): Step[] {
  if (!/^#{2,3}\s+/m.test(md)) return md.trim() ? [{ title: '', body: md.trim() }] : [];
  const parts = md.split(/^#{2,3}\s+/m).filter((part) => part.trim());
  return parts.map((part) => {
    const [title, ...rest] = part.split('\n');
    return { title: title.trim(), body: rest.join('\n').trim() };
  });
}
