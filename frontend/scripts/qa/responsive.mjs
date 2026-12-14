// T16-2 반응형 최종 테스트 (docs 3-10 4장) — 빌드 결과(dist)를 실제 Chrome으로 열어 잰다
//
// 주소 6개 × 너비 320·375·768·1024·1440·1920 (+ 720 = 1440에서 200% 확대와 같은 CSS 너비)
// - 가로 넘침: 문서 너비가 화면보다 넓은지 + 화면 밖으로 나간 요소 (잘라 보이게 감싼 것은 제외)
// - 누름 영역: 링크·버튼 등이 44×44px보다 작은지 (문장 속 링크 등 예외는 3-10에 기록)
// - 화면 캡처: 맨 위 화면 한 장씩
// 모션 축소로 연다(인트로·등장 애니메이션 없이 최종 모습). 끝까지 스크롤해 지연 요소도 그린 뒤 잰다.
//
// 사용: npm run build 뒤  node scripts/qa/responsive.mjs [결과 폴더=qa-results/responsive]
import { mkdir, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { chromium } from 'playwright-core';
import { startServer } from './serve-dist.mjs';

const PORT = 4401;
const BASE = `http://localhost:${PORT}`;
const OUT = resolve(process.argv[2] ?? 'qa-results/responsive');
const WIDTHS = [320, 375, 720, 768, 1024, 1440, 1920];
const HEIGHT = { 320: 640, 375: 812, 720: 900, 768: 1024, 1024: 768, 1440: 900, 1920: 1080 };
const MIN_TARGET = 44;

/** 빌드된 content.json 에서 첫 프로젝트 주소 (없으면 상세는 건너뜀) */
async function routes(page) {
  await page.goto(`${BASE}/projects`);
  const href = await page
    .locator('main a[href^="/projects/"]')
    .first()
    .getAttribute('href')
    .catch(() => null);
  return ['/', '/about', '/projects', ...(href ? [href] : []), '/contact', '/no-such-page'];
}

/** 페이지 끝까지 천천히 내렸다가 맨 위로 */
async function scrollThrough(page) {
  await page.evaluate(async () => {
    const wait = (ms) => new Promise((r) => setTimeout(r, ms));
    for (let y = 0; y < document.documentElement.scrollHeight; y += window.innerHeight / 2) {
      window.scrollTo(0, y);
      await wait(60);
    }
    window.scrollTo(0, 0);
    await wait(200);
  });
}

/** 브라우저 안에서 재기 */
function measure(minTarget) {
  const vw = document.documentElement.clientWidth;
  const describe = (el) => {
    const label = (el.getAttribute('aria-label') || el.textContent || el.getAttribute('href') || '')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 40);
    const cls = typeof el.className === 'string' ? el.className.split(' ')[0] : '';
    return `${el.tagName.toLowerCase()}${cls ? `.${cls}` : ''} "${label}"`;
  };
  const clippedByAncestor = (el) => {
    for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) {
      const s = getComputedStyle(p);
      if (/(hidden|clip)/.test(s.overflowX) || /(hidden|clip)/.test(s.overflow)) {
        const r = p.getBoundingClientRect();
        if (r.right <= vw + 1) return true;
      }
    }
    return false;
  };
  const visible = (el) => {
    const r = el.getBoundingClientRect();
    const s = getComputedStyle(el);
    return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && s.display !== 'none';
  };

  const overflowPx = document.documentElement.scrollWidth - vw;
  const outside = [];
  if (overflowPx > 0) {
    for (const el of document.querySelectorAll('body *')) {
      const r = el.getBoundingClientRect();
      if (
        r.width > 0 &&
        r.right > vw + 1 &&
        !clippedByAncestor(el) &&
        getComputedStyle(el).position !== 'fixed'
      ) {
        outside.push(`${describe(el)} right=${Math.round(r.right)}`);
      }
    }
  }

  const small = [];
  const targets = document.querySelectorAll(
    'a[href], button, input, select, textarea, summary, [role="button"], [tabindex]:not([tabindex="-1"])',
  );
  for (const el of targets) {
    if (!visible(el) || el.closest('[aria-hidden="true"], [inert]')) continue;
    const r = el.getBoundingClientRect();
    if (r.width < minTarget || r.height < minTarget) {
      small.push(`${describe(el)} ${Math.round(r.width)}×${Math.round(r.height)}`);
    }
  }
  return { overflowPx, outside: outside.slice(0, 8), small };
}

async function main() {
  await mkdir(OUT, { recursive: true });
  const server = await startServer(PORT, resolve('dist'));
  const browser = await chromium.launch({ channel: 'chrome' });
  const results = [];
  try {
    const probe = await browser.newPage();
    const paths = await routes(probe);
    await probe.close();

    for (const width of WIDTHS) {
      const context = await browser.newContext({
        viewport: { width, height: HEIGHT[width] },
        reducedMotion: 'reduce',
        hasTouch: width < 1024,
        isMobile: width < 768,
      });
      const page = await context.newPage();
      for (const path of paths) {
        const response = await page.goto(`${BASE}${path}`, { waitUntil: 'networkidle' });
        await page.waitForTimeout(400);
        await scrollThrough(page);
        const m = await page.evaluate(measure, MIN_TARGET);
        const name = `${width}${path.replaceAll('/', '_') || '_home'}.png`;
        await page.screenshot({ path: join(OUT, name) });
        results.push({ width, path, status: response?.status(), ...m });
        const flag = m.overflowPx > 0 ? `넘침 ${m.overflowPx}px` : '넘침 없음';
        console.log(
          `${String(width).padStart(4)} ${path.padEnd(28)} ${flag}, 44px 미만 ${m.small.length}개`,
        );
      }
      await context.close();
    }
  } finally {
    await browser.close();
    server.close();
  }

  await writeFile(join(OUT, 'result.json'), JSON.stringify(results, null, 2));
  const overflow = results.filter((r) => r.overflowPx > 0);
  console.log(`\n가로 넘침: ${overflow.length}건`);
  for (const r of overflow) console.log(` - ${r.width} ${r.path}: ${r.overflowPx}px`, r.outside);
  const smallSet = new Map();
  for (const r of results)
    for (const s of r.small)
      smallSet.set(
        s.replace(/ \d+×\d+$/, ''),
        (smallSet.get(s.replace(/ \d+×\d+$/, '')) ?? []).concat(
          `${r.width}${r.path}:${s.match(/\d+×\d+$/)[0]}`,
        ),
      );
  console.log(`44px 미만 누름 영역(종류): ${smallSet.size}개`);
  for (const [k, v] of smallSet)
    console.log(
      ` - ${k} — ${v.slice(0, 4).join(', ')}${v.length > 4 ? ` 외 ${v.length - 4}` : ''}`,
    );
  console.log(`\n캡처·결과: ${OUT}`);
}

await main();
