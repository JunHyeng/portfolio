import type { ReactNode } from 'react';
import GlassCard from '../../components/ui/GlassCard';
import NewTabHint from '../../components/ui/NewTabHint';
import type { Project } from '../../types/content';
import { listItems, pad2, troubleSteps } from './projectText';
import styles from './ProjectStory.module.css';

type ProjectStoryProps = {
  project: Project;
};

type BlockProps = {
  label: string;
  children: ReactNode;
};

/** 왼쪽 라벨 + 오른쪽 내용 한 덩어리 (시안: 라벨 x=120, 내용 x=560) */
function Block({ label, children }: BlockProps) {
  return (
    <section className={styles.block}>
      <h2 className={styles.label}>{label}</h2>
      <div className={styles.content}>{children}</div>
    </section>
  );
}

/**
 * 상세 본문 — 문제 / 내 역할 / 트러블슈팅 4단계 / 결과 / 링크 (시안 06-detail)
 * 마크다운은 지금 글머리·### 제목만 나눠 보여 준다 (제대로 된 마크다운 표시는 T6-3)
 */
export default function ProjectStory({ project }: ProjectStoryProps) {
  const steps = troubleSteps(project.troubleshooting);
  const links = [
    { label: 'GitHub', url: project.githubUrl },
    { label: 'Live demo', url: project.demoUrl },
  ].filter((link): link is { label: string; url: string } => Boolean(link.url));

  return (
    <div className={styles.story}>
      <Block label="PROBLEM">
        <GlassCard className={styles.card}>
          <p className={styles.text}>{project.problem}</p>
        </GlassCard>
      </Block>

      <Block label="MY ROLE">
        <GlassCard className={styles.card}>
          <ul className={styles.bullets}>
            {listItems(project.contributions).map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </GlassCard>
      </Block>

      {steps.length > 0 && (
        <Block label="TROUBLESHOOTING">
          <ol className={styles.steps}>
            {steps.map((step, i) => (
              <li key={`${i}-${step.title}`} className={styles.stepItem}>
                <GlassCard className={styles.step}>
                  <span className={styles.stepNo}>{pad2(i + 1)}</span>
                  {step.title && <h3 className={styles.stepTitle}>{step.title}</h3>}
                  <p className={styles.stepBody}>{step.body}</p>
                </GlassCard>
                {i < steps.length - 1 && (
                  <span className={styles.arrow} aria-hidden="true">
                    →
                  </span>
                )}
              </li>
            ))}
          </ol>
        </Block>
      )}

      {/* 시안에는 없지만 기획 1-5의 "결과" 항목 */}
      {project.results.trim() && (
        <Block label="RESULTS">
          <GlassCard className={styles.card}>
            <p className={styles.text}>{project.results}</p>
          </GlassCard>
        </Block>
      )}

      {links.length > 0 && (
        <Block label="LINKS">
          <div className={styles.links}>
            {links.map((link) => (
              <GlassCard
                key={link.label}
                as="a"
                href={link.url}
                target="_blank"
                rel="noopener noreferrer"
                radius="var(--radius-pill)"
                className={styles.linkPill}
              >
                {link.label} <span aria-hidden="true">↗</span>
                <NewTabHint />
              </GlassCard>
            ))}
          </div>
        </Block>
      )}
    </div>
  );
}
