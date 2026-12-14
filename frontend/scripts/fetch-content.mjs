// 빌드 전에 공개 데이터를 src/content/content.json 으로 만든다 (docs 3-7 빌드 흐름, T15-3)
//
// - CONTENT_API_URL(API 서버 주소, 예: https://xxx.onrender.com)이 있으면 GET /api/public/content 를 받아 저장
//   · 무료 서버가 자고 있을 수 있어 최대 2분 동안 다시 시도
//   · 끝내 실패하거나 응답 모양이 이상하면 빌드 실패(종료 코드 1) → Vercel은 이전 배포를 그대로 둠
// - CONTENT_API_URL이 없으면
//   · Vercel 빌드(VERCEL=1)에서는 실수로 샘플이 올라가지 않게 빌드 실패
//   · 내 PC에서는 content.sample.json 을 복사 (npm run dev·로컬 빌드용)

import { copyFile, mkdir, rename, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const CONTENT_DIR = join(dirname(fileURLToPath(import.meta.url)), '..', 'src', 'content');
const OUT_FILE = join(CONTENT_DIR, 'content.json');
const SAMPLE_FILE = join(CONTENT_DIR, 'content.sample.json');

const TOTAL_LIMIT_MS = Number(process.env.CONTENT_FETCH_LIMIT_MS) || 120_000; // 전체 2분 (시험용으로만 줄임)
const ATTEMPT_LIMIT_MS = 60_000; // 한 번 요청 최대 1분 (잠든 서버가 깨어나며 응답을 붙잡고 있을 수 있음)
const RETRY_DELAY_MS = 5_000;

const LIST_KEYS = ['projects', 'careers', 'certificates', 'skills', 'links'];

function log(message) {
  console.log(`[fetch-content] ${message}`);
}

function fail(message) {
  console.error(`[fetch-content] 실패: ${message}`);
  process.exit(1);
}

/** 응답이 SiteContent 모양인지 최소한으로 확인 — 이상하면 오류 문장, 괜찮으면 null */
function checkShape(data) {
  if (typeof data !== 'object' || data === null) return '객체가 아님';
  const profile = data.profile;
  if (typeof profile !== 'object' || profile === null) return 'profile 없음';
  for (const key of ['nameKo', 'nameEn', 'title', 'email']) {
    if (typeof profile[key] !== 'string') return `profile.${key} 없음`;
  }
  for (const key of LIST_KEYS) {
    if (!Array.isArray(data[key])) return `${key} 목록 없음`;
  }
  for (const project of data.projects) {
    if (
      typeof project?.slug !== 'string' ||
      !Array.isArray(project.images) ||
      !Array.isArray(project.stack)
    ) {
      return '프로젝트 항목 모양이 다름';
    }
  }
  return null;
}

/** 다시 시도해 볼 만한 실패인지 (서버가 깨어나는 중·잠깐 과부하) */
function isRetryableStatus(status) {
  return status === 408 || status === 429 || status >= 500;
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function fetchContent(endpoint) {
  const started = Date.now();
  let attempt = 0;
  let lastError = '';

  while (Date.now() - started < TOTAL_LIMIT_MS) {
    attempt += 1;
    const left = TOTAL_LIMIT_MS - (Date.now() - started);
    try {
      const response = await fetch(endpoint, {
        headers: { Accept: 'application/json' },
        signal: AbortSignal.timeout(Math.min(ATTEMPT_LIMIT_MS, left)),
      });
      if (response.ok) {
        return await response.json();
      }
      lastError = `HTTP ${response.status}`;
      if (!isRetryableStatus(response.status)) {
        fail(`${endpoint} 가 ${lastError} — 주소가 맞는지 확인 (다시 시도하지 않음)`);
      }
    } catch (error) {
      lastError = error instanceof Error ? `${error.name}: ${error.message}` : String(error);
    }
    const elapsed = Math.round((Date.now() - started) / 1000);
    log(
      `${attempt}번째 시도 실패(${lastError}, ${elapsed}초 지남) — 서버가 깨어나는 중일 수 있어 다시 시도`,
    );
    if (Date.now() - started + RETRY_DELAY_MS >= TOTAL_LIMIT_MS) break;
    await sleep(RETRY_DELAY_MS);
  }
  fail(`${attempt}번 시도했지만 받지 못함 (마지막: ${lastError}). 이전 배포가 그대로 유지됨`);
}

async function main() {
  await mkdir(CONTENT_DIR, { recursive: true });
  const base = process.env.CONTENT_API_URL?.trim().replace(/\/+$/, '');

  if (!base) {
    if (process.env.VERCEL) {
      fail(
        'Vercel 환경변수 CONTENT_API_URL 이 비어 있음 (예: https://xxx.onrender.com) — docs 3-7',
      );
    }
    await copyFile(SAMPLE_FILE, OUT_FILE);
    log('CONTENT_API_URL 없음 → 샘플 데이터(content.sample.json)를 content.json 으로 복사');
    return;
  }
  if (!/^https?:\/\//.test(base)) {
    fail(`CONTENT_API_URL 은 http(s):// 로 시작해야 함 (지금: ${base})`);
  }

  const endpoint = `${base}/api/public/content`;
  log(`${endpoint} 에서 공개 데이터 받는 중`);
  const data = await fetchContent(endpoint);

  const problem = checkShape(data);
  if (problem) fail(`응답 모양이 이상함 — ${problem}`);

  // 반쯤 쓴 파일이 남지 않게 임시 파일에 쓰고 이름 바꾸기
  const tmp = `${OUT_FILE}.tmp`;
  await writeFile(tmp, `${JSON.stringify(data, null, 2)}\n`, 'utf8');
  await rename(tmp, OUT_FILE);

  const counts = LIST_KEYS.map((key) => `${key} ${data[key].length}`).join(', ');
  log(
    `저장 완료 → src/content/content.json (${counts}, generatedAt ${data.generatedAt ?? '없음'})`,
  );
}

await main();
