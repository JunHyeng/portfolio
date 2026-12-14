import content from '../content/content';
import usePageMeta from '../hooks/usePageMeta';
import { homeMeta } from '../seo/pageMeta';
import AboutTeaser from '../sections/home/AboutTeaser';
import ContactCta from '../sections/home/ContactCta';
import Hero from '../sections/home/Hero';
import SkillsMarquee from '../sections/home/SkillsMarquee';
import WorksWheel from '../sections/home/works/WorksWheel';

// Hero(T2-D1, 리빌 T3-2)·Works(T2-D2, 회전 T4-2)·About 요약·Skills·Contact CTA(T2-D3 정적)
// About 텍스트 채움 T5-1 ✅, Skills 마퀴 T5-2 ✅, Contact 마그네틱 T5-3 ✅
const { profile, projects, skills } = content;
const year = new Date(content.generatedAt).getFullYear();

export default function HomePage() {
  usePageMeta(homeMeta(profile));

  return (
    <>
      <Hero profile={profile} skills={skills} year={year} />
      <WorksWheel projects={projects} />
      <AboutTeaser profile={profile} />
      {/* 기술이 하나도 없으면 띠가 선만 남아 깨져 보이므로 섹션째 뺀다 (관리자에서 기술을 넣으면 다시 나옴) */}
      {skills.length > 0 && <SkillsMarquee skills={skills} />}
      <ContactCta email={profile.email} />
    </>
  );
}
