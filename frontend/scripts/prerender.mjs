// 빌드 마지막 단계: 페이지별 HTML 미리 만들기 + sitemap.xml + robots.txt (docs 3-7 빌드 흐름, T16-4)
//
// 1) vite build 가 만든 dist/index.html 을 틀로 쓰고
// 2) vite build --ssr 이 만든 dist-ssr/entry-server.js 로 주소마다 본문을 그려 #root 안에 넣고
// 3) 페이지마다 title·description·canonical·OG·Twitter 카드를 넣어 dist/<주소>.html 로 저장
//    (vercel.json cleanUrls: /about → about.html, 없는 주소 → 404.html 을 404 상태로)
// 4) /admin 용 빈 틀 admin.html(noindex), sitemap.xml, robots.txt 생성
//
// 사이트 주소: SITE_URL → Vercel이 주는 VERCEL_PROJECT_PRODUCTION_URL → 기본값 순서

import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const DIST = join(ROOT, 'dist');
const SSR_ENTRY = join(ROOT, 'dist-ssr', 'entry-server.js');

const DEFAULT_SITE_URL = 'https://portfolio-orcin-six-24.vercel.app';
const DEFAULT_OG_IMAGE = { path: '/og-default.png', width: 1200, height: 630 };
const OG_IMAGE_ALT = 'JunHyung Lee — Backend Developer Portfolio';

function siteUrl() {
  const fromEnv =
    process.env.SITE_URL?.trim() ||
    (process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : '');
  return (fromEnv || DEFAULT_SITE_URL).replace(/\/+$/, '');
}

/** HTML 속성·글자 안에 넣을 값 */
export function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('"', '&quot;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;');
}

/**
 * 프로젝트 대표 이미지를 OG 이미지로 — Cloudinary 주소면 1200×630 JPG로 잘라 받는 주소로 바꾼다
 * (webp는 일부 메신저 미리보기가 못 읽음). 다른 주소는 그대로.
 */
export function ogImageUrl(source) {
  const match =
    /^(https:\/\/res\.cloudinary\.com\/[^/]+\/image\/upload\/)(.+?)(\.[a-z0-9]+)?$/i.exec(source);
  if (!match) return { url: source, width: null, height: null };
  // 업로드 때 붙은 변환(c_limit,w_1600 등)은 두고, 맨 앞에 OG 크기 변환을 하나 더 얹는다
  return {
    url: `${match[1]}c_fill,g_auto,w_1200,h_630,q_auto/${match[2]}.jpg`,
    width: 1200,
    height: 630,
  };
}

/** 한 페이지의 <head> 추가 태그 */
function headTags(page, site, fullTitle) {
  const isNotFound = page.path === '/404';
  const url = `${site}${page.path === '/' ? '/' : page.path}`;
  const image = page.image
    ? ogImageUrl(page.image)
    : { url: `${site}${DEFAULT_OG_IMAGE.path}`, ...DEFAULT_OG_IMAGE };
  const tags = [];
  if (isNotFound) {
    tags.push('<meta name="robots" content="noindex" />');
  } else {
    tags.push(`<link rel="canonical" href="${escapeHtml(url)}" />`);
  }
  tags.push(
    `<meta property="og:type" content="${page.path.startsWith('/projects/') ? 'article' : 'website'}" />`,
    '<meta property="og:site_name" content="JunHyung Lee Portfolio" />',
    '<meta property="og:locale" content="ko_KR" />',
    `<meta property="og:title" content="${escapeHtml(fullTitle)}" />`,
    `<meta property="og:description" content="${escapeHtml(page.meta.description)}" />`,
  );
  if (!isNotFound) tags.push(`<meta property="og:url" content="${escapeHtml(url)}" />`);
  tags.push(`<meta property="og:image" content="${escapeHtml(image.url)}" />`);
  if (image.width) {
    tags.push(
      `<meta property="og:image:width" content="${image.width}" />`,
      `<meta property="og:image:height" content="${image.height}" />`,
    );
  }
  tags.push(
    `<meta property="og:image:alt" content="${escapeHtml(page.image ? fullTitle : OG_IMAGE_ALT)}" />`,
    '<meta name="twitter:card" content="summary_large_image" />',
  );
  return tags.map((tag) => `    ${tag}`).join('\n');
}

/** 틀(index.html)에 제목·설명·추가 태그·본문 넣기 */
export function fillTemplate(template, { title, description, extraHead, body }) {
  const steps = [
    [/<title>[^<]*<\/title>/, `<title>${escapeHtml(title)}</title>`],
    [
      /<meta\s+name="description"\s+content="[^"]*"\s*\/>/,
      `<meta name="description" content="${escapeHtml(description)}" />`,
    ],
    ['  </head>', `${extraHead}\n  </head>`],
    ['<div id="root"></div>', `<div id="root">${body}</div>`],
  ];
  let html = template;
  for (const [pattern, replacement] of steps) {
    const found = typeof pattern === 'string' ? html.includes(pattern) : pattern.test(html);
    if (!found) throw new Error(`index.html 틀에서 ${pattern} 자리를 찾지 못함`);
    html = html.replace(pattern, () => replacement);
  }
  return html;
}

export function sitemapXml(pages, site, lastmod) {
  const urls = pages
    .filter((page) => page.inSitemap)
    .map(
      (page) =>
        `  <url>\n    <loc>${escapeHtml(`${site}${page.path}`)}</loc>\n    <lastmod>${lastmod}</lastmod>\n  </url>`,
    )
    .join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
}

export function robotsTxt(site) {
  return `User-agent: *\nAllow: /\nDisallow: /admin\n\nSitemap: ${site}/sitemap.xml\n`;
}

async function main() {
  const site = siteUrl();
  const template = await readFile(join(DIST, 'index.html'), 'utf8');
  const entry = await import(pathToFileURL(SSR_ENTRY).href);
  const { fullTitle } = entry;
  const pages = entry.pages();

  for (const page of pages) {
    const title = fullTitle(page.meta);
    const html = fillTemplate(template, {
      title,
      description: page.meta.description,
      extraHead: headTags(page, site, title),
      body: entry.render(page.path),
    });
    const out = join(DIST, page.file);
    await mkdir(dirname(out), { recursive: true });
    await writeFile(out, html, 'utf8');
  }

  // 관리자: 본문 없는 틀 + 검색 제외 (vercel.json 에서 /admin/* → admin.html)
  const adminHtml = fillTemplate(template, {
    title: 'Akin Admin',
    description: '관리자 화면',
    extraHead: '    <meta name="robots" content="noindex, nofollow" />',
    body: '',
  });
  await writeFile(join(DIST, 'admin.html'), adminHtml, 'utf8');

  const lastmod = (entry.generatedAt ?? new Date().toISOString()).slice(0, 10);
  await writeFile(join(DIST, 'sitemap.xml'), sitemapXml(pages, site, lastmod), 'utf8');
  await writeFile(join(DIST, 'robots.txt'), robotsTxt(site), 'utf8');

  console.log(
    `[prerender] ${pages.length}개 페이지 + admin.html + sitemap.xml + robots.txt (사이트 주소 ${site})`,
  );
}

// 테스트에서 함수만 가져다 쓸 때는 실행하지 않음
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  await main();
}
