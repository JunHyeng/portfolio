import { useRef } from 'react';
import GlassCard from '../../components/ui/GlassCard';
import useParallax from '../../hooks/useParallax';
import type { Project } from '../../types/content';
import styles from './ProjectCover.module.css';

type ProjectCoverProps = {
  project: Project;
};

/**
 * 상세 대표 이미지 카드 + 패럴랙스(I-12) (T6-3).
 * 이미지: coverUrl → 갤러리 첫 장 → 없으면 COVER IMAGE 자리(장식).
 * 틀 비율 고정(aspect-ratio)이라 이미지가 늦게 와도 레이아웃이 흔들리지 않는다.
 */
export default function ProjectCover({ project }: ProjectCoverProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  useParallax(frameRef);

  const first = project.images[0];
  const src = project.coverUrl ?? first?.url ?? null;
  // alt 필수: 갤러리 첫 장이면 그 설명, 아니면 "프로젝트명 대표 이미지"
  const alt = !project.coverUrl && first?.alt.trim() ? first.alt : `${project.title} 대표 이미지`;

  return (
    <GlassCard className={styles.card} radius="var(--radius-card-lg)">
      <div ref={frameRef} className={styles.frame}>
        {src ? (
          <img
            src={src}
            alt={alt}
            loading="lazy"
            decoding="async"
            className={styles.img}
            data-parallax
          />
        ) : (
          <span className={styles.placeholder} aria-hidden="true">
            COVER IMAGE
          </span>
        )}
      </div>
    </GlassCard>
  );
}
