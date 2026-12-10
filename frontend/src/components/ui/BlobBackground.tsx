import type { CSSProperties } from 'react';
import styles from './BlobBackground.module.css';

export type Blob = {
  /** 가로 위치 (CSS 값, 예: '20%') — 블롭 중심 기준 */
  x: string;
  /** 세로 위치 (CSS 값, 예: '30%') */
  y: string;
  /** 지름 (CSS 값, 예: '40vw') */
  size: string;
  /** 1: #35005D, 2: #6A2BC2 55%, 3: #B794FF 35% */
  tone: 1 | 2 | 3;
};

type BlobBackgroundProps = {
  blobs: Blob[];
};

const toneClass = { 1: styles.tone1, 2: styles.tone2, 3: styles.tone3 } as const;

/** 섹션 뒤에 까는 흐린 보라 블롭 (부모는 position: relative 필요). 마우스 따라가기는 추후 GSAP로 */
export default function BlobBackground({ blobs }: BlobBackgroundProps) {
  return (
    <div className={styles.root} aria-hidden="true">
      {blobs.map((blob, i) => (
        <span
          key={i}
          className={`${styles.blob} ${toneClass[blob.tone]}`}
          style={
            {
              '--blob-x': blob.x,
              '--blob-y': blob.y,
              '--blob-size': blob.size,
            } as CSSProperties
          }
        />
      ))}
    </div>
  );
}
