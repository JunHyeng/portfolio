import type { CSSProperties, ReactNode } from 'react';
import GlassCard from '../../components/ui/GlassCard';
import Markdown from '../../components/ui/Markdown';
import NewTabHint from '../../components/ui/NewTabHint';
import type { Project } from '../../types/content';
import ProjectGallery from './ProjectGallery';
import { pad2, stepColumns, troubleSteps } from './projectText';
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
 * 상세 본문 — 문제 / 내 역할 / 트러블슈팅 단계 / 결과 / 갤러리 / 링크 (시안 06-detail, 갤러리는 2026-12-19 추가)
 * 본문은 Markdown 컴포넌트로 (T6-3). 트러블슈팅은 제목마다 단계 카드(h3)로 나누고, 단계 안 글도 마크다운(제목은 h4부터).
 * 단계가 1개(### 제목 없이 쓴 글 포함)면 다른 칸처럼 넓은 카드 1장, 2장 이상이면 카드 수만큼 열(최대 4)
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
          <Markdown source={project.problem} className={styles.text} />
        </GlassCard>
      </Block>

      <Block label="MY ROLE">
        <GlassCard className={styles.card}>
          <Markdown source={project.contributions} className={styles.text} />
        </GlassCard>
      </Block>

      {steps.length === 1 && (
        <Block label="TROUBLESHOOTING">
          <GlassCard className={styles.card}>
            {steps[0].title && <h3 className={styles.singleTitle}>{steps[0].title}</h3>}
            <Markdown
              source={steps[0].body}
              headingBase={steps[0].title ? 4 : 3}
              className={styles.text}
            />
          </GlassCard>
        </Block>
      )}

      {steps.length > 1 && (
        <Block label="TROUBLESHOOTING">
          <ol
            className={styles.steps}
            style={{ '--step-cols': stepColumns(steps.length) } as CSSProperties}
          >
            {steps.map((step, i) => (
              <li key={`${i}-${step.title}`} className={styles.stepItem}>
                <GlassCard className={styles.step}>
                  <span className={styles.stepNo}>{pad2(i + 1)}</span>
                  {step.title && <h3 className={styles.stepTitle}>{step.title}</h3>}
                  <Markdown source={step.body} headingBase={4} className={styles.stepBody} />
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
            <Markdown source={project.results} className={styles.text} />
          </GlassCard>
        </Block>
      )}

      {project.images.length > 0 && (
        <Block label="GALLERY">
          <ProjectGallery images={project.images} />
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
