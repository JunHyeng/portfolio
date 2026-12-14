import { useEffect } from 'react';
import { fullTitle, type PageMeta } from '../seo/pageMeta';

/**
 * 주소마다 다른 <title>과 meta description (3-10 품질 기준 6.4.2 / WCAG 2.4.2).
 * 탭 제목 형식: "페이지 — JunHyung Lee". null을 주면 아무것도 바꾸지 않는다
 * (예: 상세 주소인데 프로젝트가 없어서 404를 그릴 때 — 404 페이지가 직접 정한다).
 * 값은 seo/pageMeta.ts — 첫 HTML(빌드 때 프리렌더링, T16-4)과 같은 값. 이 훅은 사이트 안 이동 때 탭 제목·설명을 맞춘다.
 */
export default function usePageMeta(meta: PageMeta | null) {
  const title = meta?.title;
  const description = meta?.description;

  useEffect(() => {
    if (description === undefined) return;
    document.title = fullTitle({ title, description });

    let tag = document.querySelector<HTMLMetaElement>('meta[name="description"]');
    if (!tag) {
      tag = document.createElement('meta');
      tag.name = 'description';
      document.head.append(tag);
    }
    tag.content = description;
  }, [title, description]);
}
