import { careersApi, certificatesApi } from '../api/careers';
import EntrySection from '../components/EntrySection';
import EntryTabs from '../components/EntryTabs';
import PageHeader from '../components/PageHeader';
import PublishButton from '../components/PublishButton';
import useEntryTabs from '../components/useEntryTabs';
import useAdminMeta from '../useAdminMeta';
import CareerFields from './careers/CareerFields';
import { careerFormConfig } from './careers/careerForm';
import CertificateFields from './careers/CertificateFields';
import { certificateFormConfig, certificateTypeLabel } from './careers/certificateForm';

type CareerTab = 'careers' | 'certificates';
const TABS: readonly CareerTab[] = ['careers', 'certificates'];
const LABELS: Record<CareerTab, string> = { careers: '경력', certificates: '자격증·학력' };

const PENDING = {
  careers: { key: 'careers', label: '경력 수정' },
  certificates: { key: 'certificates', label: '자격증·학력 수정' },
} as const;

/**
 * 경력·자격증 /admin/careers (T14-2, 시안 v2-15, 1-8 "목록 + 인라인 편집").
 * 탭 2개(주소 ?tab=certificates로 기억) — 카드 목록(끌어서 순서 = 사이트 소개 화면 순서) + 옆 편집 패널.
 */
export default function CareersPage() {
  useAdminMeta('경력·자격증');
  const { tab, changeTab, handleDirty, regionProps } = useEntryTabs(TABS, 'career');
  const careers = careersApi.useList();
  const certificates = certificatesApi.useList();

  const tabs = (
    <EntryTabs
      tabs={TABS}
      value={tab}
      onChange={changeTab}
      labels={LABELS}
      counts={{ careers: careers.data?.length, certificates: certificates.data?.length }}
      label="경력·자격증 구분"
      idPrefix="career"
    />
  );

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
