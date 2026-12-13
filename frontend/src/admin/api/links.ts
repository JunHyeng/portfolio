import { createListResource, type ListItem } from './listResource';

/** 링크 저장 본문 (3-9 "링크") — url은 http(s)만 */
export type LinkBody = {
  label: string;
  url: string;
};

export type LinkItem = ListItem<LinkBody>;

export const linksApi = createListResource<LinkBody>('/api/admin/links', 'links');
