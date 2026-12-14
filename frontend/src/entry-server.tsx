import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router';
import AppRoutes from './AppRoutes';
import content from './content/content';
import {
  aboutMeta,
  contactMeta,
  homeMeta,
  notFoundMeta,
  projectMeta,
  projectsMeta,
  type PageMeta,
} from './seo/pageMeta';

// 빌드 때만 쓰는 서버 렌더링 입구 (T16-4) — vite build --ssr 로 묶어 scripts/prerender.mjs 가 부른다.
// 브라우저 번들에는 들어가지 않는다.

export type PrerenderPage = {
  /** 주소 (예: /projects/akin-portfolio). 404는 '/404' */
  path: string;
  /** 저장할 파일 (dist 기준, 예: projects/akin-portfolio.html) */
  file: string;
  meta: PageMeta;
  /** OG 이미지 원본 주소 (없으면 기본 이미지) */
  image: string | null;
  /** sitemap.xml 에 넣을지 */
  inSitemap: boolean;
};

const { profile, projects } = content;

/** 미리 만들 페이지 목록 — 공개 프로젝트마다 상세 페이지 하나씩 */
export function pages(): PrerenderPage[] {
  return [
    { path: '/', file: 'index.html', meta: homeMeta(profile), image: null, inSitemap: true },
    { path: '/about', file: 'about.html', meta: aboutMeta(profile), image: null, inSitemap: true },
    {
      path: '/projects',
      file: 'projects.html',
      meta: projectsMeta({ profile, projects }),
      image: null,
      inSitemap: true,
    },
    ...projects.map((project) => ({
      path: `/projects/${project.slug}`,
      file: `projects/${project.slug}.html`,
      meta: projectMeta(project),
      image: project.coverUrl ?? project.images[0]?.url ?? null,
      inSitemap: true,
    })),
    {
      path: '/contact',
      file: 'contact.html',
      meta: contactMeta(profile),
      image: null,
      inSitemap: true,
    },
    { path: '/404', file: '404.html', meta: notFoundMeta, image: null, inSitemap: false },
  ];
}

/** 한 주소의 본문 HTML (#root 안에 들어갈 내용) */
export function render(path: string): string {
  return renderToString(
    <StaticRouter location={path}>
      <AppRoutes />
    </StaticRouter>,
  );
}

export { fullTitle } from './seo/pageMeta';

/** 사이트 최근 변경 시각 (sitemap lastmod) */
export const generatedAt: string = content.generatedAt;
