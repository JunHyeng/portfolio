import { useCallback, useEffect, useRef } from 'react';
import { useSearchParams } from 'react-router';
import { careersApi, certificatesApi } from '../api/careers';
import EntrySection from '../components/EntrySection';
import PageHeader from '../components/PageHeader';
import PublishButton from '../components/PublishButton';
import useAdminMeta from '../useAdminMeta';
import CareerFields from './careers/CareerFields';
import { careerFormConfig } from './careers/careerForm';
import CareerTabs from './careers/CareerTabs';
import { tabId, tabPanelId, type CareerTab } from './careers/tabIds';
import CertificateFields from './careers/CertificateFields';
import { certificateFormConfig, certificateTypeLabel } from './careers/certificateForm';

const LABELS: Record<CareerTab, string> = { careers: '경력', certificates: '자격증·학력' };

const PENDING = {
  careers: { key: 'careers', label: '경력 수정' },
  certificates: { key: 'certificates', label: '자격증·학력 수정' },
} as const;

const DISCARD = '저장하지 않은 변경이 있어요. 버리고 탭을 바꿀까요?';

/**
 * 경력·자격증 /admin/careers (T14-2, 시안 v2-15, 1-8 "목록 + 인라인 편집").
 * 탭 2개(주소 ?tab=certificates로 기억) — 카드 목록(끌어서 순서 = 사이트 소개 화면 순서) + 옆 편집 패널.
 */
export default function CareersPage() {
  useAdminMeta('경력·자격증');
  const [params, setParams] = useSearchParams();
  const tab: CareerTab = params.get('tab') === 'certificates' ? 'certificates' : 'careers';
  const careers = careersApi.useList();
  const certificates = certificatesApi.useList();

  const dirtyRef = useRef(false);
  const handleDirty = useCallback((dirty: boolean) => {
    dirtyRef.current = dirty;
  }, []);

  // 탭을 바꾸면 목록 덩어리와 함께 탭도 새로 그려짐 → 바뀐 뒤 새 탭에 포커스 (누른 탭이 사라져 포커스를 잃지 않게)
  const focusTab = useRef(false);
  useEffect(() => {
    if (!focusTab.current) return;
    focusTab.current = false;
    document.getElementById(tabId(tab))?.focus();
  }, [tab]);

  const changeTab = (next: CareerTab) => {
    if (next === tab) return;
    if (dirtyRef.current && !window.confirm(DISCARD)) return;
    focusTab.current = true;
    setParams(next === 'careers' ? {} : { tab: next }, { replace: true });
  };

  const tabs = (
    <CareerTabs
      value={tab}
      onChange={changeTab}
      labels={LABELS}
      counts={{ careers: careers.data?.length, certificates: certificates.data?.length }}
    />
  );
  const regionProps = { id: tabPanelId(tab), role: 'tabpanel', 'aria-labelledby': tabId(tab) };

  return (
    <>
      <PageHeader title="경력·자격증">
        <PublishButton />
      </PageHeader>

      {tab === 'careers' ? (
        <EntrySection
          key="careers"
          resource={careersApi}
          query={careers}
          config={careerFormConfig}
          pending={PENDING.careers}
          noun="경력"
          toCard={(career) => ({
            id: career.id,
            title: career.company,
            badge: career.role,
            meta: career.period,
            body: career.description,
          })}
          renderFields={(editor) => <CareerFields editor={editor} />}
          toolbar={tabs}
          regionProps={regionProps}
          onDirtyChange={handleDirty}
        />
      ) : (
        <EntrySection
          key="certificates"
          resource={certificatesApi}
          query={certificates}
          config={certificateFormConfig}
          pending={PENDING.certificates}
          noun="자격증·학력"
          toCard={(item) => ({
            id: item.id,
            title: item.name,
            badge: certificateTypeLabel(item.type),
            meta: item.acquiredAt || undefined,
          })}
          renderFields={(editor) => <CertificateFields editor={editor} />}
          toolbar={tabs}
          regionProps={regionProps}
          onDirtyChange={handleDirty}
        />
      )}
    </>
  );
}
