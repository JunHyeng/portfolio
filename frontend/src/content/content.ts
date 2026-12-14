import type { SiteContent } from '../types/content';
import data from './content.json';

// 화면에서 쓰는 공개 데이터 — content.json은 빌드·개발 시작 때 scripts/fetch-content.mjs가 만든다 (git 제외, T15-3)
// 운영(Vercel): CONTENT_API_URL의 /api/public/content 응답 / 내 PC에서 주소가 없으면 content.sample.json 복사본
const content: SiteContent = data as SiteContent;

export default content;
