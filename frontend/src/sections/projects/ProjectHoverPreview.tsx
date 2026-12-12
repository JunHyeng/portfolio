import { useRef, type RefObject } from 'react';
import { gsap, useGSAP } from '../../lib/gsap';
import type { Project } from '../../types/content';
import styles from './ProjectHoverPreview.module.css';

type ProjectHoverPreviewProps = {
  projects: Project[];
  /** 줄들이 들어 있는 목록 — 이 안의 [data-preview-index] 줄에 마우스가 오면 보여 준다 */
  listRef: RefObject<HTMLElement | null>;
};

/** 커서 오른쪽으로 얼마나 떨어뜨릴지 (px) — 읽고 있는 글자를 가리지 않게 */
const OFFSET_X = 32;

/**
 * I-11 목록 호버 이미지 — 줄에 마우스를 올리면 그 프로젝트 대표 이미지가 커서를 따라온다.
 * 이미지는 프로젝트마다 한 겹씩 미리 겹쳐 두고, 줄이 바뀌면 보이는 겹만 바꾼다(src 교체 시 깜빡임 방지).
 * 이미지가 없으면 프로젝트 이름 카드. 마우스 기기 + 모션 축소가 아닐 때만 (정보는 줄에 다 있음).
 * 움직이는 요소라 backdrop-filter 없이 반투명 배경만 (3-4 글래스 성능 규칙).
 */
export default function ProjectHoverPreview({ projects, listRef }: ProjectHoverPreviewProps) {
  const previewRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const list = listRef.current!;
      const preview = previewRef.current!;
      const layers = [...preview.querySelectorAll<HTMLElement>('[data-preview-layer]')];
      const mm = gsap.matchMedia();

      mm.add(
        '(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)',
        () => {
          gsap.set(preview, { yPercent: -50, scale: 0, autoAlpha: 0 });
          const follow = { duration: 0.5, ease: 'power3.out' };
          const xTo = gsap.quickTo(preview, 'x', follow);
          const yTo = gsap.quickTo(preview, 'y', follow);
          let active = -1;
          let visible = false;

          const show = (index: number, event: PointerEvent) => {
            if (!visible) {
              // 처음 나타날 때는 (0,0)에서 날아오지 않게 커서 자리로 바로 옮긴다
              gsap.set(preview, { x: event.clientX + OFFSET_X, y: event.clientY });
              xTo(event.clientX + OFFSET_X, event.clientX + OFFSET_X);
              yTo(event.clientY, event.clientY);
              visible = true;
            }
            if (index !== active) {
              active = index;
              layers.forEach((layer, i) => gsap.set(layer, { autoAlpha: i === index ? 1 : 0 }));
              gsap.fromTo(
                preview,
                { scale: 0.85 },
                { scale: 1, autoAlpha: 1, duration: 0.4, ease: 'power3.out', overwrite: 'auto' },
              );
            }
          };

          const hide = () => {
            if (!visible) return;
            visible = false;
            active = -1;
            gsap.to(preview, {
              scale: 0,
              autoAlpha: 0,
              duration: 0.3,
              ease: 'power2.in',
              overwrite: 'auto',
            });
          };

          const move = (event: PointerEvent) => {
            const row = (event.target as Element).closest<HTMLElement>('[data-preview-index]');
            if (!row) return hide(); // 빈 자리 줄·줄 사이 틈
            show(Number(row.dataset.previewIndex), event);
            xTo(event.clientX + OFFSET_X);
            yTo(event.clientY);
          };

          list.addEventListener('pointermove', move);
          list.addEventListener('pointerleave', hide);
          window.addEventListener('scroll', hide, { passive: true }); // 스크롤하면 줄이 커서 밑에서 바뀌므로 숨김
          return () => {
            list.removeEventListener('pointermove', move);
            list.removeEventListener('pointerleave', hide);
            window.removeEventListener('scroll', hide);
          };
        },
      );

      return () => mm.revert();
    },
    { scope: previewRef, dependencies: [projects.length] },
  );

  return (
    <div ref={previewRef} className={styles.preview} aria-hidden="true">
      {projects.map((project) => {
        const url = project.images[0]?.url ?? project.coverUrl;
        return (
          <div key={project.slug} className={styles.layer} data-preview-layer>
            {url ? (
              <img src={url} alt="" className={styles.img} loading="lazy" />
            ) : (
              <span className={styles.noImage}>{project.title}</span>
            )}
          </div>
        );
      })}
    </div>
  );
}
