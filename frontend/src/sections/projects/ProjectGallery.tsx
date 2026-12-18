import GlassCard from '../../components/ui/GlassCard';
import NewTabHint from '../../components/ui/NewTabHint';
import type { ProjectImage } from '../../types/content';
import styles from './ProjectGallery.module.css';

type ProjectGalleryProps = {
  images: ProjectImage[];
};

/**
 * 상세 GALLERY — 관리자에서 올린 갤러리 이미지 전부 (2026-12-19 추가, 시안 06-detail에는 없음).
 * - 화면 캡처는 잘리면 안 되니 틀(16:10) 안에 통째로(contain), 누르면 원본을 새 창으로
 * - 설명(대체 텍스트)은 보이는 캡션으로도 씀. 화면 읽기는 링크 이름으로 한 번만 읽게 캡션은 aria-hidden
 */
export default function ProjectGallery({ images }: ProjectGalleryProps) {
  const listClass = [styles.grid, images.length === 1 ? styles.single : '']
    .filter(Boolean)
    .join(' ');

  return (
    <ul className={listClass}>
      {images.map((image, i) => (
        <li key={`${i}-${image.url}`}>
          <figure className={styles.figure}>
            <GlassCard
              as="a"
              href={image.url}
              target="_blank"
              rel="noopener noreferrer"
              radius={20}
              className={styles.frame}
            >
              <img
                className={styles.image}
                src={image.url}
                alt=""
                loading="lazy"
                decoding="async"
              />
              <span className="sr-only">{image.alt} — 원본 크게 보기</span>
              <NewTabHint />
            </GlassCard>
            <figcaption className={styles.caption} aria-hidden="true">
              {image.alt}
            </figcaption>
          </figure>
        </li>
      ))}
    </ul>
  );
}
