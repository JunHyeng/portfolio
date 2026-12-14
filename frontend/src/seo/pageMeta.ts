import type { Profile, Project, SiteContent } from '../types/content';

// 페이지마다의 제목·설명 — 화면(usePageMeta)과 빌드 때 프리렌더링(entry-server → prerender.mjs)이 같은 값을 쓴다 (T16-4)

/** 사이트 이름 — 탭 제목 끝에 붙는다 */
export const SITE_NAME = 'JunHyung Lee';
/** 홈 탭 제목 (index.html의 기본 제목과 같게) */
export const HOME_TITLE = `${SITE_NAME} — Backend Developer Portfolio`;

export type PageMeta = {
  /** 페이지 이름 (예: 'About'). 없으면 홈 제목 */
  title?: string;
  /** 검색 결과·공유 미리보기에 쓰이는 한두 문장 */
  description: string;
};

/** 탭·검색 결과에 보이는 전체 제목: "페이지 — JunHyung Lee" */
export function fullTitle(meta: PageMeta): string {
  return meta.title ? `${meta.title} — ${SITE_NAME}` : HOME_TITLE;
}

export const homeMeta = (profile: Profile): PageMeta => ({
  description: `${profile.nameKo} 백엔드 개발자 포트폴리오. ${profile.summary}`,
});

export const aboutMeta = (profile: Profile): PageMeta => ({
  title: 'About',
  description: `${profile.nameKo}의 경력·학력·자격증·기술 스택. ${profile.tagline}`,
});

export const projectsMeta = (content: Pick<SiteContent, 'profile' | 'projects'>): PageMeta => ({
  title: 'Projects',
  description: `${content.profile.nameKo}의 프로젝트 ${content.projects.length}개 — 역할, 기술 스택, 진행 연도`,
});

export const projectMeta = (project: Project): PageMeta => ({
  title: project.title,
  description: project.summary,
});

export const contactMeta = (profile: Profile): PageMeta => ({
  title: 'Contact',
  description: `채용·협업 제안은 이메일로 연락 주세요 — ${profile.email}`,
});

export const notFoundMeta: PageMeta = {
  title: '페이지를 찾을 수 없음',
  description: '요청한 페이지를 찾을 수 없습니다.',
};
