import { useRef } from 'react';
import BlobBackground, { type Blob } from '../../components/ui/BlobBackground';
import GlassCard from '../../components/ui/GlassCard';
import useMagnetic from '../../hooks/useMagnetic';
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

/** 메인 Contact CTA — 이메일 버튼이 커서 쪽으로 살짝 끌려온다 (I-09 마그네틱) */
export default function ContactCta({ email }: ContactCtaProps) {
  const sectionRef = useRef<HTMLElement>(null);
  useMagnetic(sectionRef);

  return (
    <section ref={sectionRef} className={styles.cta} aria-labelledby="contact-cta-title">
      <BlobBackground blobs={CTA_BLOBS} />

      <div className={styles.inner}>
        <p className={styles.label}>(CONTACT)</p>
        <h2 id="contact-cta-title" className={styles.title}>
          <em>Let&apos;s</em> talk
        </h2>
        <p className={styles.sub}>새 프로젝트나 채용 이야기, 메일로 편하게 연락 주세요.</p>

        {/* 마그네틱은 감싸는 상자가 움직이고, 버튼 자신은 호버 효과(살짝 떠오름)만 */}
        <span className={styles.magnet} data-magnetic>
          <GlassCard
            as="a"
            href={`mailto:${email}`}
            radius="var(--radius-pill)"
            className={styles.email}
          >
            {email}
            <span className={styles.arrow} aria-hidden="true">
              ↗
            </span>
          </GlassCard>
        </span>
      </div>
    </section>
  );
}
