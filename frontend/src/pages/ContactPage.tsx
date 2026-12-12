import BlobBackground, { type Blob } from '../components/ui/BlobBackground';
import content from '../content/content';
import usePageMeta from '../hooks/usePageMeta';
import EmailCard from '../sections/contact/EmailCard';
import styles from './ContactPage.module.css';

// T2-D3 정적 구현 — 시안 docs/2-화면설계/svg-v2/07-contact.svg (리빌 애니메이션은 T6-4)
const { profile, links } = content;

// 시안 07-contact.svg (1920×1080) 블롭 위치를 % / vw로 옮김
const CONTACT_BLOBS: Blob[] = [
  { x: '67.7%', y: '51.9%', size: '72.9vw', tone: 1 },
  { x: '85.9%', y: '72.2%', size: '39.6vw', tone: 2 },
  { x: '36.5%', y: '27.8%', size: '33.3vw', tone: 3 },
];

export default function ContactPage() {
  usePageMeta({
    title: 'Contact',
    description: `채용·협업 제안은 이메일로 연락 주세요 — ${profile.email}`,
  });

  return (
    <section className={styles.contact} aria-labelledby="contact-title">
      <BlobBackground blobs={CONTACT_BLOBS} />

      <div className={styles.inner}>
        <div className={styles.text}>
          <p className={styles.label}>(CONTACT)</p>
          <h1 id="contact-title" className={styles.title}>
            <em className={styles.italic}>Let&apos;s work</em>
            <span className={styles.together}>together.</span>
          </h1>
          <p className={styles.sub}>채용·협업 제안 모두 환영합니다. 메일로 편하게 연락 주세요.</p>
        </div>

        <div className={styles.card}>
          <EmailCard email={profile.email} links={links} resumeUrl={profile.resumeUrl} />
        </div>
      </div>
    </section>
  );
}
