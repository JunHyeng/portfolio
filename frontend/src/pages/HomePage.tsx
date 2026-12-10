import content from '../content/content';
import AboutTeaser from '../sections/home/AboutTeaser';
import ContactCta from '../sections/home/ContactCta';
import Hero from '../sections/home/Hero';
import SkillsMarquee from '../sections/home/SkillsMarquee';
import WorksWheel from '../sections/home/works/WorksWheel';

// Hero(T2-D1)·Works(T2-D2, 회전 T4-2)·About 요약·Skills·Contact CTA(T2-D3 정적)
// 남은 애니메이션: Hero 리빌 T3-2, About 텍스트 채움 T5-1, Skills 마퀴 T5-2, 마그네틱 T5-3
const { profile, projects, skills } = content;
const year = new Date(content.generatedAt).getFullYear();

export default function HomePage() {
  return (
    <>
      <Hero profile={profile} skills={skills} year={year} />
      <WorksWheel projects={projects} />
      <AboutTeaser profile={profile} />
      <SkillsMarquee skills={skills} />
      <ContactCta email={profile.email} />
    </>
  );
}
