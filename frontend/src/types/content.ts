// 공개 데이터 타입 — GET /api/public/content 응답(= content.json)과 1:1로 맞춤 (docs 3-5)
// 값이 없을 수 있는 URL은 null

export type Profile = {
  nameKo: string;
  nameEn: string;
  title: string;
  /** Hero 한 줄 문구 */
  tagline: string;
  /** About 소개 문단 */
  summary: string;
  email: string;
  photoUrl: string | null;
  resumeUrl: string | null;
};

export type ProjectImage = {
  url: string;
  alt: string;
};

export type Project = {
  /** URL용 이름 (영문 소문자·숫자·하이픈) */
  slug: string;
  /** 표시 순서 (1부터) */
  order: number;
  title: string;
  summary: string;
  period: string;
  team: string;
  role: string;
  stack: string[];
  coverUrl: string | null;
  /** 2~3장, 첫 장 = 메인 휠 카드 */
  images: ProjectImage[];
  /** 아래 4개는 마크다운 텍스트 */
  problem: string;
  contributions: string;
  troubleshooting: string;
  results: string;
  githubUrl: string | null;
  demoUrl: string | null;
};

export type Career = {
  company: string;
  role: string;
  period: string;
  description: string;
};

export type CertificateType = 'CERTIFICATE' | 'EDUCATION';

/** 자격증 + 학력 */
export type Certificate = {
  name: string;
  type: CertificateType;
  acquiredAt: string;
};

/** WORK: 실무 / PROJECT: 프로젝트 / LEARNING: 학습 중 */
export type SkillLevel = 'WORK' | 'PROJECT' | 'LEARNING';

export type Skill = {
  name: string;
  level: SkillLevel;
};

export type Link = {
  label: string;
  url: string;
};

/** 사이트 전체 공개 데이터 (빌드 때 한 번 받음) */
export type SiteContent = {
  profile: Profile;
  /** 공개 프로젝트만, order 순 */
  projects: Project[];
  careers: Career[];
  certificates: Certificate[];
  skills: Skill[];
  links: Link[];
  /** 생성 시각 (ISO 8601) */
  generatedAt: string;
};
