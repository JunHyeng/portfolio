import type { LinkBody, LinkItem } from '../../api/links';
import { createRules, type EntryErrors, type EntryFormConfig } from '../../components/entryForm';

/**
 * 링크 폼 (T14-3, 시안 v2-16). 서버 규칙은 LinkSaveRequest와 같다 (3-9 "링크").
 * 주소는 http(s)만 — mailto:는 받지 않음(이메일은 프로필에서, 9-2). 시안의 표시 스위치는 데이터에 없어 뺌 (9-2).
 */
export type LinkForm = LinkBody;

export const LINK_LIMITS = { label: 50, url: 500 } as const;

/** 서버 InputRules.URL_PATTERN과 같음 */
const URL_PATTERN = /^https?:\/\/\S+$/;

export function validateLink(form: LinkForm): EntryErrors {
  const errors: EntryErrors = {};
  const rules = createRules(errors);
  rules.required('label', form.label, '링크 이름을 입력해 주세요. (예: GitHub)');
  rules.max('label', form.label, LINK_LIMITS.label, '링크 이름');
  rules.required('url', form.url, '주소를 입력해 주세요.');
  rules.max('url', form.url, LINK_LIMITS.url, '주소');
  const url = form.url.trim();
  if (!errors.url) {
    if (/^mailto:/i.test(url) || /^[^\s/:]+@[^\s/]+$/.test(url)) {
      errors.url =
        '이메일은 프로필의 이메일 칸에서 관리해요. 여기에는 https:// 주소를 넣어 주세요.';
    } else if (!URL_PATTERN.test(url)) {
      errors.url = 'http:// 또는 https:// 로 시작하고 띄어쓰기 없는 주소를 입력해 주세요.';
    }
  }
  return errors;
}

const ORDER = ['label', 'url'];

export const linkFormConfig: EntryFormConfig<LinkForm, LinkBody, LinkItem> = {
  empty: { label: '', url: '' },
  fromItem: (link) => ({ label: link.label, url: link.url }),
  toBody: (form) => ({ label: form.label.trim(), url: form.url.trim() }),
  validate: validateLink,
  order: ORDER,
  fromServerField: (field) => (ORDER.includes(field) ? field : null),
};
