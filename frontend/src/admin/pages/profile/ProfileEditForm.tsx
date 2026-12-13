import { useEffect } from 'react';
import GlassCard from '../../../components/ui/GlassCard';
import type { Profile } from '../../api/profile';
import FormField from '../../components/FormField';
import ImageUploader from '../../components/ImageUploader';
import PageHeader from '../../components/PageHeader';
import ResumeUploader from '../../components/ResumeUploader';
import { PROFILE_LIMITS } from './profileForm';
import useProfileEditor from './useProfileEditor';
import styles from './Profile.module.css';

/** 프로필 수정 폼 (시안 v2-14) — 왼쪽 사진·이력서, 오른쪽 기본 정보 */
export default function ProfileEditForm({ profile }: { profile: Profile }) {
  const editor = useProfileEditor(profile);
  const { form, errors, set, register } = editor;
  const formId = 'profile-form';

  // '불러오는 중' 제목에 갔던 포커스가 풀렸으면 새 h1로 (ProjectEditForm과 같음)
  useEffect(() => {
    const idx = (window.history.state as { idx?: number } | null)?.idx ?? 0;
    if (idx === 0) return;
    if (document.activeElement && document.activeElement !== document.body) return;
    const heading = document.querySelector<HTMLElement>('main h1');
    if (!heading) return;
    heading.tabIndex = -1;
    heading.focus({ preventScroll: true });
  }, []);

  const name = form.nameKo.trim() || profile.nameKo;

  return (
    <>
      <PageHeader title="프로필">
        <p className={styles.dirty} aria-live="polite">
          {editor.dirty ? '저장하지 않은 변경이 있어요' : ''}
        </p>
        <button
          type="submit"
          form={formId}
          className={styles.save}
          aria-disabled={editor.saving || undefined}
        >
          {editor.saving ? '저장 중…' : '저장'}
        </button>
      </PageHeader>

      <p role="status" className={styles.ok}>
        {editor.message?.tone === 'ok' ? editor.message.text : ''}
      </p>
      <p role="alert" className={styles.error}>
        {editor.message?.tone === 'error' ? editor.message.text : ''}
      </p>

      <form id={formId} className={styles.layout} onSubmit={editor.handleSubmit} noValidate>
        <GlassCard className={styles.card}>
          <section className={styles.section} aria-labelledby="profile-photo">
            <h2 id="profile-photo" className={styles.heading}>
              사진
            </h2>
            <p className={styles.note}>소개(About) 화면에 보여요. 정사각으로 잘라 보여 줘요.</p>
            <ImageUploader
              value={form.photoUrl}
              onChange={(url) => set('photoUrl', url)}
              previewAlt={`${name} 사진 미리보기`}
              shape="square"
              noun="사진"
            />
          </section>
          <section className={styles.section} aria-labelledby="profile-resume">
            <h2 id="profile-resume" className={styles.heading}>
              이력서 PDF
            </h2>
            <p className={styles.note}>소개·연락 화면의 [이력서 받기]가 이 파일을 내려받아요.</p>
            <ResumeUploader value={form.resumeUrl} onChange={(url) => set('resumeUrl', url)} />
          </section>
        </GlassCard>

        <GlassCard className={styles.card}>
          <h2 className={styles.heading}>기본 정보</h2>
          <div className={styles.grid}>
            <FormField
              label="이름 (한글)"
              required
              value={form.nameKo}
              onChange={(value) => set('nameKo', value)}
              max={PROFILE_LIMITS.nameKo}
              error={errors.nameKo}
              autoComplete="name"
              inputRef={register('nameKo')}
            />
            <FormField
              label="이름 (영문)"
              required
              value={form.nameEn}
              onChange={(value) => set('nameEn', value)}
              max={PROFILE_LIMITS.nameEn}
              error={errors.nameEn}
              spellCheck={false}
              inputRef={register('nameEn')}
            />
          </div>
          <FormField
            label="직함"
            required
            value={form.title}
            onChange={(value) => set('title', value)}
            max={PROFILE_LIMITS.title}
            error={errors.title}
            placeholder="예: Backend Developer"
            inputRef={register('title')}
          />
          <FormField
            label="한 줄 소개"
            value={form.tagline}
            onChange={(value) => set('tagline', value)}
            max={PROFILE_LIMITS.tagline}
            hint="소개(About) 화면 설명과 검색 결과 설명에 쓰여요."
            error={errors.tagline}
            inputRef={register('tagline')}
          />
          <FormField
            label="소개"
            rows={6}
            value={form.summary}
            onChange={(value) => set('summary', value)}
            max={PROFILE_LIMITS.summary}
            hint="메인 소개 문단과 소개(About) 화면에 그대로 보여요."
            error={errors.summary}
            inputRef={register('summary')}
          />
          <FormField
            label="이메일"
            required
            type="email"
            value={form.email}
            onChange={(value) => set('email', value)}
            max={PROFILE_LIMITS.email}
            hint="연락(Contact) 화면에 보여요."
            error={errors.email}
            autoComplete="email"
            spellCheck={false}
            inputRef={register('email')}
          />
        </GlassCard>
      </form>
    </>
  );
}
