import { useEffect, useState } from 'react';
import GlassCard from '../../components/ui/GlassCard';
import NewTabHint from '../../components/ui/NewTabHint';
import { copyText, displayUrl } from '../../lib/clipboard';
import type { Link } from '../../types/content';
import styles from './EmailCard.module.css';

type EmailCardProps = {
  email: string;
  /** GitHub 등 (content.links) */
  links: Link[];
  /** 이력서 PDF, 없으면 "준비 중" */
  resumeUrl: string | null;
};

type CopyState = 'idle' | 'copied' | 'failed';

/** 복사 결과 문구를 보여 주는 시간(ms) */
const NOTICE_MS = 2000;

/** Contact 이메일 글래스 카드 — 시안 07-contact (620×380, 1920 기준) */
export default function EmailCard({ email, links, resumeUrl }: EmailCardProps) {
  const [copy, setCopy] = useState<CopyState>('idle');

  // 잠시 뒤 원래 버튼 글자로
  useEffect(() => {
    if (copy === 'idle') return;
    const timer = window.setTimeout(() => setCopy('idle'), NOTICE_MS);
    return () => window.clearTimeout(timer);
  }, [copy]);

  const handleCopy = async () => {
    setCopy((await copyText(email)) ? 'copied' : 'failed');
  };

  return (
    <GlassCard className={styles.card} radius="var(--radius-card-lg)">
      <p className={styles.label}>EMAIL</p>
      <p className={styles.email}>{email}</p>

      <div className={styles.actions}>
        <GlassCard
          as="button"
          type="button"
          radius="var(--radius-pill)"
          className={`${styles.pill} ${styles.copy}`}
          onClick={handleCopy}
        >
          {/* 이름은 보이는 글자로 시작 (Q-10: 음성으로 "Copy"라고 불러도 눌림) + 숨은 설명 */}
          {copy === 'copied' ? 'Copied' : 'Copy'}
          {copy === 'copied' && <span aria-hidden="true"> ✓</span>}
          <span className={styles.srOnly}> — 이메일 주소 {email}</span>
        </GlassCard>
        <a href={`mailto:${email}`} className={`${styles.pill} ${styles.open}`}>
          Open mail <span aria-hidden="true">↗</span>
        </a>
      </div>

      {/* 스크린 리더에 복사 결과 알림. 실패하면 화면에도 안내 */}
      <p className={styles.notice} role="status">
        {copy === 'copied' && '이메일 주소를 복사했습니다.'}
        {copy === 'failed' && '복사하지 못했어요. 주소를 길게 눌러 직접 복사해 주세요.'}
      </p>

      <dl className={styles.rows}>
        {links.map((link) => (
          <div key={link.url} className={styles.row}>
            <dt>{link.label}</dt>
            <dd>
              <a href={link.url} target="_blank" rel="noopener noreferrer">
                {displayUrl(link.url)} <span aria-hidden="true">↗</span>
                <NewTabHint />
              </a>
            </dd>
          </div>
        ))}
        <div className={styles.row}>
          <dt>Resume</dt>
          <dd>
            {resumeUrl ? (
              <a href={resumeUrl} target="_blank" rel="noopener noreferrer">
                PDF 다운로드 <span aria-hidden="true">↗</span>
                <NewTabHint />
              </a>
            ) : (
              <span className={styles.pending}>준비 중</span>
            )}
          </dd>
        </div>
      </dl>
    </GlassCard>
  );
}
