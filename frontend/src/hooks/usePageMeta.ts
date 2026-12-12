import { useEffect } from 'react';

/** 사이트 이름 — 탭 제목 끝에 붙는다 */
export const SITE_NAME = 'JunHyung Lee';
/** 홈 탭 제목 (index.html의 기본 제목과 같게) */
export const HOME_TITLE = `${SITE_NAME} — Backend Developer Portfolio`;

type PageMeta = {
  /** 페이지 이름 (예: 'About'). 없으면 홈 제목 */
  title?: string;
  /** 검색 결과·공유 미리보기에 쓰이는 한두 문장 */
  description: string;
};

/**
 * 주소마다 다른 <title>과 meta description (3-10 품질 기준 6.4.2 / WCAG 2.4.2).
 * 탭 제목 형식: "페이지 — JunHyung Lee". null을 주면 아무것도 바꾸지 않는다
 * (예: 상세 주소인데 프로젝트가 없어서 404를 그릴 때 — 404 페이지가 직접 정한다).
 */
export default function usePageMeta(meta: PageMeta | null) {
  const title = meta?.title;
  const description = meta?.description;

  useEffect(() => {
    if (description === undefined) return;
    document.title = title ? `${title} — ${SITE_NAME}` : HOME_TITLE;

    let tag = document.querySelector<HTMLMetaElement>('meta[name="description"]');
    if (!tag) {
      tag = document.createElement('meta');
      tag.name = 'description';
      document.head.append(tag);
    }
    tag.content = description;
  }, [title, description]);
}
