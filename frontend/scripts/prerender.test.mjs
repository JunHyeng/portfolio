import { describe, expect, it } from 'vitest';
import { escapeHtml, fillTemplate, ogImageUrl, robotsTxt, sitemapXml } from './prerender.mjs';

// 빌드 때 페이지별 HTML 만들기(T16-4) — 순수 함수만 시험 (실제 렌더링은 npm run build 로 확인)
const TEMPLATE = `<html>
  <head>
    <meta name="description" content="기본" />
    <title>기본 제목</title>
  </head>
  <body>
    <div id="root"></div>
  </body>
</html>`;

describe('ogImageUrl', () => {
  it('Cloudinary 이미지는 1200×630 JPG 주소로 바꾼다', () => {
    expect(
      ogImageUrl('https://res.cloudinary.com/demo/image/upload/v17/portfolio/a1.webp'),
    ).toEqual({
      url: 'https://res.cloudinary.com/demo/image/upload/c_fill,g_auto,w_1200,h_630,q_auto/v17/portfolio/a1.jpg',
      width: 1200,
      height: 630,
    });
  });

  it('확장자가 없어도 .jpg를 붙인다', () => {
    expect(ogImageUrl('https://res.cloudinary.com/demo/image/upload/v1/x').url).toBe(
      'https://res.cloudinary.com/demo/image/upload/c_fill,g_auto,w_1200,h_630,q_auto/v1/x.jpg',
    );
  });

  it('다른 주소는 그대로, 크기는 모름', () => {
    expect(ogImageUrl('https://example.com/a.png')).toEqual({
      url: 'https://example.com/a.png',
      width: null,
      height: null,
    });
  });
});

describe('fillTemplate', () => {
  it('제목·설명·추가 태그·본문을 제자리에 넣고 값은 이스케이프한다', () => {
    const html = fillTemplate(TEMPLATE, {
      title: 'A & B',
      description: '"따옴표" <태그>',
      extraHead: '    <meta property="og:title" content="x" />',
      body: '<main>본문</main>',
    });
    expect(html).toContain('<title>A &amp; B</title>');
    expect(html).toContain('<meta name="description" content="&quot;따옴표&quot; &lt;태그&gt;" />');
    expect(html).toContain('    <meta property="og:title" content="x" />\n  </head>');
    expect(html).toContain('<div id="root"><main>본문</main></div>');
  });

  it('본문에 $ 같은 특수 문자가 있어도 그대로 넣는다', () => {
    const html = fillTemplate(TEMPLATE, {
      title: 't',
      description: 'd',
      extraHead: '',
      body: "$& $1 $'",
    });
    expect(html).toContain('<div id="root">$& $1 $\'</div>');
  });

  it('틀에 자리가 없으면 빌드를 멈춘다', () => {
    expect(() =>
      fillTemplate('<html></html>', { title: 't', description: 'd', extraHead: '', body: '' }),
    ).toThrow();
  });
});

describe('sitemap·robots', () => {
  const pages = [
    { path: '/', inSitemap: true },
    { path: '/projects/a&b', inSitemap: true },
    { path: '/404', inSitemap: false },
  ];

  it('sitemap에는 표시한 페이지만, 주소는 이스케이프', () => {
    const xml = sitemapXml(pages, 'https://x.dev', '2026-12-14');
    expect(xml).toContain('<loc>https://x.dev/</loc>');
    expect(xml).toContain('<loc>https://x.dev/projects/a&amp;b</loc>');
    expect(xml).not.toContain('/404');
    expect(xml.match(/<lastmod>2026-12-14<\/lastmod>/g)).toHaveLength(2);
  });

  it('robots는 /admin을 막고 sitemap 주소를 알린다', () => {
    expect(robotsTxt('https://x.dev')).toBe(
      'User-agent: *\nAllow: /\nDisallow: /admin\n\nSitemap: https://x.dev/sitemap.xml\n',
    );
  });

  it('escapeHtml', () => {
    expect(escapeHtml('<a href="x">&</a>')).toBe('&lt;a href=&quot;x&quot;&gt;&amp;&lt;/a&gt;');
  });
});
