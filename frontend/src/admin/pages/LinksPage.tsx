import { displayUrl } from '../../lib/clipboard';
import { linksApi } from '../api/links';
import EntrySection from '../components/EntrySection';
import PageHeader from '../components/PageHeader';
import PublishButton from '../components/PublishButton';
import useAdminMeta from '../useAdminMeta';
import LinkFields from './links/LinkFields';
import { linkFormConfig } from './links/linkForm';
import styles from './links/Links.module.css';

const PENDING = { key: 'links', label: '링크 수정' };
const INTRO_ID = 'links-intro';

/**
 * 링크 /admin/links (T14-3, 시안 v2-16, 1-8 "목록 + 순서").
 * 카드 목록(끌어서 순서 = 푸터·Contact 순서) + 옆 편집 패널(이름·주소).
 */
export default function LinksPage() {
  useAdminMeta('링크');
  const links = linksApi.useList();

  return (
    <>
      <PageHeader title="링크">
        <PublishButton />
      </PageHeader>

      <EntrySection
        resource={linksApi}
        query={links}
        config={linkFormConfig}
        pending={PENDING}
        noun="링크"
        toCard={(link) => ({ id: link.id, title: link.label, meta: displayUrl(link.url) })}
        renderFields={(editor) => <LinkFields editor={editor} />}
        toolbar={
          <p id={INTRO_ID} className={styles.intro}>
            링크 목록 <span className={styles.sub}>· 사이트 푸터·Contact에 이 순서로 보여요</span>
          </p>
        }
        regionProps={{ id: 'links-panel', role: 'region', 'aria-labelledby': INTRO_ID }}
        hint="끌어서 순서 변경(푸터·Contact 순서)"
      />
    </>
  );
}
