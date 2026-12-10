import GlassCard from '../../components/ui/GlassCard';
import type { Certificate } from '../../types/content';
import styles from './AboutCards.module.css';

type EducationCardsProps = {
  certificates: Certificate[];
};

/** About 학력·자격증 — 글래스 카드 2장 나란히 (시안 04-about, 820×260씩) */
export default function EducationCards({ certificates }: EducationCardsProps) {
  const education = certificates.filter((cert) => cert.type === 'EDUCATION');
  const licenses = certificates.filter((cert) => cert.type === 'CERTIFICATE');

  return (
    <div className={styles.grid2}>
      <GlassCard className={styles.card}>
        <h3 className={styles.cardLabel}>EDUCATION</h3>
        {education.map((edu) => (
          <div key={edu.name} className={styles.edu}>
            <p className={styles.eduName}>{edu.name}</p>
            {edu.acquiredAt && <p className={styles.eduMeta}>{edu.acquiredAt}</p>}
          </div>
        ))}
      </GlassCard>

      <GlassCard className={styles.card}>
        <h3 className={styles.cardLabel}>CERTIFICATES</h3>
        <ul className={styles.certs}>
          {licenses.map((cert) => (
            <li key={cert.name} className={styles.cert}>
              {cert.name}
              {cert.acquiredAt && <span className={styles.certYear}>{cert.acquiredAt}</span>}
            </li>
          ))}
        </ul>
      </GlassCard>
    </div>
  );
}
