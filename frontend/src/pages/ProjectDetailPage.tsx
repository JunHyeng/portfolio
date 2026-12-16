import { Link, useParams } from 'react-router';
import BlobBackground, { type Blob } from '../components/ui/BlobBackground';
import GlassCard from '../components/ui/GlassCard';
import content from '../content/content';
import usePageMeta from '../hooks/usePageMeta';
import { projectMeta } from '../seo/pageMeta';
import ProjectCover from '../sections/projects/ProjectCover';
import ProjectStory from '../sections/projects/ProjectStory';
import { nextProject, pad2, startYear } from '../sections/projects/projectText';
import NotFoundPage from './NotFoundPage';
import styles from './ProjectDetailPage.module.css';

// T2-D5 정적 구현 — 시안 docs/2-화면설계/svg/06-detail.svg (1920×2900)
// T6-3: 대표 이미지 패럴랙스(I-12)는 ProjectCover, 본문 마크다운은 ProjectStory → Markdown
const { projects } = content;

// 시안 블롭 4개 (세로는 페이지 높이 2900 기준 %)
const DETAIL_BLOBS: Blob[] = [
  { x: '78.1%', y: '13.8%', size: '62.5vw', tone: 1 },
  { x: '15.6%', y: '31%', size: '52vw', tone: 2 },
  { x: '83.3%', y: '58.6%', size: '41.7vw', tone: 3 },
  { x: '20.8%', y: '86.2%', size: '62.5vw', tone: 1 },
];

export default function ProjectDetailPage() {
  const { slug = '' } = useParams();
  const index = projects.findIndex((p) => p.slug === slug);
  const found = index < 0 ? null : projects[index];
  // 없는 프로젝트면 null → 아래 NotFoundPage가 제목을 정한다
  usePageMeta(found && projectMeta(found));
  if (index < 0) return <NotFoundPage />;

  const project = projects[index];
  const next = nextProject(projects, slug);
  const meta = [
    { label: 'PERIOD', value: project.period },
    { label: 'TEAM', value: project.team },
    { label: 'ROLE', value: project.role },
    { label: 'STACK', value: project.stack.join(' · ') },
  ];

  return (
    // key: 다른 프로젝트로 넘어가면 처음부터 다시 그림
    <article key={slug} className={styles.page}>
      <BlobBackground blobs={DETAIL_BLOBS} />

      {/* 프로젝트가 1개뿐이면 "다음 프로젝트"가 없어 아래 여백도 사라지므로 따로 준다 */}
      <div className={next ? styles.inner : `${styles.inner} ${styles.innerEnd}`}>
        <Link to="/projects" className={styles.back}>
          <span aria-hidden="true">←</span> All projects
        </Link>

        <header className={styles.head}>
          <p className={styles.kicker}>
            ({pad2(index + 1)}) — {startYear(project.period)}
          </p>
          <h1 className={styles.title}>{project.title}</h1>
          <p className={styles.summary}>{project.summary}</p>
        </header>

        <dl className={styles.meta}>
          {meta.map((item) => (
            <GlassCard key={item.label} className={styles.metaCard} radius={22}>
              <dt className={styles.metaLabel}>{item.label}</dt>
              <dd className={styles.metaValue}>{item.value}</dd>
            </GlassCard>
          ))}
        </dl>

        <ProjectCover project={project} />

        <ProjectStory project={project} />

        {next && (
          <Link to={`/projects/${next.slug}`} className={styles.next}>
            {/* 링크 이름: "NEXT PROJECT: 제목" — 목적지를 알 수 있게 */}
            <span className={styles.nextLabel}>NEXT PROJECT</span>
            <span className="sr-only">: </span>
            <span className={styles.nextRow}>
              <span className={styles.nextTitle}>{next.title}</span>
              <span className={styles.nextArrow} aria-hidden="true">
                →
              </span>
            </span>
          </Link>
        )}
      </div>
    </article>
  );
}
