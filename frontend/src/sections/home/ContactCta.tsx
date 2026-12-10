import BlobBackground, { type Blob } from '../../components/ui/BlobBackground';
import GlassCard from '../../components/ui/GlassCard';
import styles from './ContactCta.module.css';

type ContactCtaProps = {
  email: string;
};

// 큰 글자 뒤에 보라 블롭 (글래스 버튼이 보이도록)
const CTA_BLOBS: Blob[] = [
  { x: '50%', y: '55%', size: '56vw', tone: 1 },
  { x: '62%', y: '68%', size: '28vw', tone: 2 },
  { x: '36%', y: '40%', size: '20vw', tone: 3 },
];

/** 메인 Contact CTA — 정적 배치 (마그네틱 버튼 I-09는 T5-3) */
export default function ContactCta({ email }: ContactCtaProps) {
  return (
    <section className={styles.cta} aria-labelledby="contact-cta-title">
      <BlobBackground blobs={CTA_BLOBS} />

      <div className={styles.inner}>
        <p className={styles.label}>(CONTACT)</p>
        <h2 id="contact-cta-title" className={styles.title}>
          <em>Let&apos;s</em> talk
        </h2>
        <p className={styles.sub}>새 프로젝트나 채용 이야기, 메일로 편하게 연락 주세요.</p>

        <GlassCard
          as="a"
          href={`mailto:${email}`}
          radius="var(--radius-pill)"
          className={styles.email}
          data-magnetic
        >
          {email}
          <span className={styles.arrow} aria-hidden="true">
            ↗
          </span>
        </GlassCard>
      </div>
    </section>
  );
}
