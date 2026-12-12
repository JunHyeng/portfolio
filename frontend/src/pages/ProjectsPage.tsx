import { useRef } from 'react';
import BlobBackground, { type Blob } from '../components/ui/BlobBackground';
import content from '../content/content';
import usePageMeta from '../hooks/usePageMeta';
import ProjectHoverPreview from '../sections/projects/ProjectHoverPreview';
import ProjectRow, { EmptyRow } from '../sections/projects/ProjectRow';
import { emptyRowText, pad2 } from '../sections/projects/projectText';
import listStyles from '../sections/projects/ProjectList.module.css';
import styles from './ProjectsPage.module.css';

// T2-D5 정적 구현 — 시안 docs/2-화면설계/svg-v2/05-projects.svg (1920×1080)
// 줄에 마우스를 올리면 대표 이미지가 커서를 따라옴(I-11, T6-2). VIEW 커서는 전역 Cursor(T7-1)가 data-cursor="view"를 보고 띄움
const { profile, projects } = content;

// 시안 블롭 위치 (1920×1080 기준)
const PROJECTS_BLOBS: Blob[] = [
  { x: '77.1%', y: '51.9%', size: '58.3vw', tone: 1 },
  { x: '20.8%', y: '27.8%', size: '37.5vw', tone: 2 },
  { x: '67.7%', y: '83.3%', size: '31.25vw', tone: 3 },
];

export default function ProjectsPage() {
  usePageMeta({
    title: 'Projects',
    description: `${profile.nameKo}의 프로젝트 ${projects.length}개 — 역할, 기술 스택, 진행 연도`,
  });
  const empty = emptyRowText(projects.length);
  const listRef = useRef<HTMLOListElement>(null);

  return (
    <div className={styles.page}>
      <BlobBackground blobs={PROJECTS_BLOBS} />

      <div className={styles.inner}>
        <header className={styles.head}>
          <h1 className={styles.title}>
            Projects
            {/* 보이는 (07)은 숨기고 "7개"로 읽게 (Q-13: sup에는 aria-label이 안 먹힘) */}
            <sup className={styles.count} aria-hidden="true">
              ({pad2(projects.length)})
            </sup>
            <span className="sr-only"> {projects.length}개</span>
          </h1>
          <p className={styles.note}>새 작업물이 생길 때마다 추가됩니다</p>
        </header>

        <div className={listStyles.columns} aria-hidden="true">
          <span>NO</span>
          <span>PROJECT</span>
          <span>ROLE</span>
          <span>STACK</span>
          <span>YEAR</span>
        </div>

        <ol ref={listRef} className={listStyles.list}>
          {projects.map((project, i) => (
            <ProjectRow key={project.slug} project={project} number={i + 1} />
          ))}
          {empty && <EmptyRow number={projects.length + 1} text={empty} />}
        </ol>
      </div>

      <ProjectHoverPreview projects={projects} listRef={listRef} />
    </div>
  );
}
