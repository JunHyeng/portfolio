// T16-3 접근성 최종 테스트 (docs 3-10 4장) — 빌드 결과(dist)를 실제 Chrome으로 열어 axe-core로 검사
//
// 6개 주소 × 375·1440, 움직임 켬(인트로는 이미 본 것으로)·모션 축소 두 가지
// 끝까지 스크롤해 등장 애니메이션을 모두 끝낸 뒤 WCAG 2.0·2.1·2.2 A·AA 규칙으로 검사
// - violations(위반): 0이어야 통과
// - incomplete(판정 보류 — 주로 그라데이션·글래스 위 글자 대비): 목록만 남기고 수동 확인
// 그리고 렌더된 HTML을 결과 폴더에 저장 (HTML 검증기 입력용)
//
// 사용: npm run build 뒤  node scripts/qa/a11y.mjs [결과 폴더=qa-results/a11y]
import { mkdir, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import AxeBuilder from '@axe-core/playwright';
import { chromium } from 'playwright-core';
import { startServer } from './serve-dist.mjs';

const PORT = 4402;
const BASE = `http://localhost:${PORT}`;
const OUT = resolve(process.argv[2] ?? 'qa-results/a11y');
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];
const SIZES = [
  { width: 375, height: 812, isMobile: true, hasTouch: true },
  { width: 1440, height: 900 },
];

async function routes(page) {
  await page.goto(`${BASE}/projects`);
  const href = await page
    .locator('main a[href^="/projects/"]')
    .first()
    .getAttribute('href')
    .catch(() => null);
  return ['/', '/about', '/projects', ...(href ? [href] : []), '/contact', '/no-such-page'];
}

/** 끝까지 천천히 내려 등장 애니메이션을 모두 끝냄 (맨 아래에 둔 채로 검사 — 고정 요소도 함께) */
async function scrollThrough(page) {
  await page.evaluate(async () => {
    const wait = (ms) => new Promise((r) => setTimeout(r, ms));
    for (let y = 0; y <= document.documentElement.scrollHeight; y += window.innerHeight / 3) {
      window.scrollTo(0, y);
      await wait(250);
    }
    await wait(1500);
  });
}

async function main() {
  await mkdir(join(OUT, 'html'), { recursive: true });
  const server = await startServer(PORT, resolve('dist'));
  const browser = await chromium.launch({ channel: 'chrome' });
  const results = [];
  try {
    const probe = await browser.newPage();
    const paths = await routes(probe);
    await probe.close();

    for (const motion of ['no-preference', 'reduce']) {
      for (const size of SIZES) {
        const { width, height, ...device } = size;
        const context = await browser.newContext({
          viewport: { width, height },
          reducedMotion: motion,
          ...device,
        });
        // 인트로 커튼은 세션당 1번 — 이미 본 것으로 두고 페이지 자체를 검사
        await context.addInitScript(() => sessionStorage.setItem('introSeen', '1'));
        const page = await context.newPage();
        for (const path of paths) {
          await page.goto(`${BASE}${path}`, { waitUntil: 'networkidle' });
          await page.waitForTimeout(1500);
          await scrollThrough(page);
          const axe = await new AxeBuilder({ page }).withTags(TAGS).analyze();
          const violations = axe.violations.map((v) => ({
            id: v.id,
            impact: v.impact,
            help: v.help,
            nodes: v.nodes.map((n) => n.target.join(' ')).slice(0, 5),
          }));
          const incomplete = axe.incomplete.map((v) => ({ id: v.id, count: v.nodes.length }));
          results.push({ motion, width, path, violations, incomplete });
          console.log(
            `${motion === 'reduce' ? '모션축소' : '움직임  '} ${String(width).padStart(4)} ${path.padEnd(28)} 위반 ${violations.length} · 보류 ${incomplete.map((i) => `${i.id} ${i.count}`).join(', ') || '0'}`,
          );
          if (motion === 'no-preference' && width === 1440) {
            const html = await page.evaluate(
              () => `<!doctype html>\n${document.documentElement.outerHTML}`,
            );
            await writeFile(join(OUT, 'html', `${path.replaceAll('/', '_') || '_'}.html`), html);
          }
        }
        await context.close();
      }
    }
  } finally {
    await browser.close();
    server.close();
  }

  await writeFile(join(OUT, 'result.json'), JSON.stringify(results, null, 2));
  const failed = results.filter((r) => r.violations.length > 0);
  console.log(`\n위반 있는 화면: ${failed.length}개`);
  for (const r of failed) {
    for (const v of r.violations) {
      console.log(
        ` - ${r.motion} ${r.width} ${r.path}: [${v.impact}] ${v.id} — ${v.help}`,
        v.nodes,
      );
    }
  }
  console.log(`결과: ${OUT}`);
  if (failed.length > 0) process.exitCode = 1;
}

await main();
