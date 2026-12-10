import type { SiteContent } from '../types/content';
import sample from './content.sample.json';

// 화면에서 쓰는 공개 데이터. 지금은 샘플 JSON, 배포 연결(T15-3) 때 빌드 시 받은 content.json으로 교체
const content: SiteContent = sample as SiteContent;

export default content;
