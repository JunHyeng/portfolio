import BlobBackground, { type Blob } from './components/ui/BlobBackground';
import GlassCard from './components/ui/GlassCard';
import styles from './App.module.css';

// 임시 확인 화면 (T1-2): 블롭 배경 + 글래스 카드. 라우터는 T1-3에서 추가 (admin은 lazy 로딩)
const previewBlobs: Blob[] = [
  { x: '30%', y: '35%', size: '45vw', tone: 1 },
  { x: '65%', y: '60%', size: '35vw', tone: 2 },
  { x: '55%', y: '30%', size: '22vw', tone: 3 },
];

export default function App() {
  return (
    <main className={styles.preview}>
      <BlobBackground blobs={previewBlobs} />
      <GlassCard className={styles.card}>
        <p className={styles.meta}>(01) Design tokens</p>
        <h2>
          Akin <em>Portfolio</em>
        </h2>
        <p className={styles.sub}>보라 배경 위 유리 카드 — 디자인 토큰과 글래스 컴포넌트 확인용</p>
      </GlassCard>
    </main>
  );
}
