import { createListResource, type ListItem } from './listResource';

/** 경력 저장 본문 (3-9 "경력") — period는 한 줄 글자 (예: "2022.08 – 2023.10") */
export type CareerBody = {
  company: string;
  role: string;
  period: string;
  description: string;
};

export type Career = ListItem<CareerBody>;

export const careersApi = createListResource<CareerBody>('/api/admin/careers', 'careers');

/** 자격증·학력 구분 (3-9 — 대문자만) */
export type CertificateType = 'CERTIFICATE' | 'EDUCATION';

/** 자격증·학력 저장 본문 (3-9 "자격증·학력") — acquiredAt은 비우면 "" */
export type CertificateBody = {
  name: string;
  type: CertificateType;
  acquiredAt: string;
};

export type Certificate = ListItem<CertificateBody>;

export const certificatesApi = createListResource<CertificateBody>(
  '/api/admin/certificates',
  'certificates',
);
