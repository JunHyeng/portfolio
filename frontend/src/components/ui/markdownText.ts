// Markdown 컴포넌트가 쓰는 순수 함수들 (Vitest로 확인)

/** 마크다운 트리의 노드 (필요한 부분만) */
export type MdNode = { type: string; depth?: number; children?: MdNode[] };

/**
 * 마크다운 제목 단계를 페이지 구조에 맞춤 (3-10 5.3.2 — h2 아래는 h3부터, 건너뛰지 않기).
 * 글에서 가장 높은 제목(top)을 base로 두고, 나머지는 그 차이만큼 아래로. 최대 h6.
 * 예) base 3: "## 문제" → h3, 그 아래 "### 원인" → h4. "# 큰 제목"으로 써도 h3.
 */
export function headingDepth(depth: number, top: number, base: number): number {
  return Math.min(6, base + Math.max(0, depth - top));
}

/** remark 플러그인: 트리의 모든 heading 깊이를 headingDepth로 바꾼다 */
export function remarkHeadingBase(base: number) {
  return () => (tree: MdNode) => {
    const headings: MdNode[] = [];
    const walk = (node: MdNode) => {
      if (node.type === 'heading') headings.push(node);
      node.children?.forEach(walk);
    };
    walk(tree);
    if (headings.length === 0) return;
    const top = Math.min(...headings.map((h) => h.depth ?? 1));
    headings.forEach((h) => {
      h.depth = headingDepth(h.depth ?? 1, top, base);
    });
  };
}

/** 새 창으로 열 외부 주소인가 (http·https) */
export function isExternalUrl(href: string | undefined): boolean {
  return Boolean(href && /^https?:\/\//i.test(href));
}

/** 같은 사이트 안 주소인가 ("/projects" — "//다른도메인"은 제외) */
export function isInternalPath(href: string | undefined): boolean {
  return Boolean(href && href.startsWith('/') && !href.startsWith('//'));
}
