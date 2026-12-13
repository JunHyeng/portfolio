/** 경력·자격증 화면의 탭 이름과 id (CareerTabs·CareersPage 공용) */
export type CareerTab = 'careers' | 'certificates';

export const TAB_ORDER: CareerTab[] = ['careers', 'certificates'];

export const tabId = (tab: CareerTab) => `career-tab-${tab}`;
export const tabPanelId = (tab: CareerTab) => `career-panel-${tab}`;
