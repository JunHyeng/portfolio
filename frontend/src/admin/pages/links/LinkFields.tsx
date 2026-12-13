import type { LinkBody } from '../../api/links';
import type { EntryEditor } from '../../components/EntrySection';
import FormField from '../../components/FormField';
import { LINK_LIMITS, type LinkForm } from './linkForm';

/** 링크 패널 칸 — 이름·주소 */
export default function LinkFields({ editor }: { editor: EntryEditor<LinkForm, LinkBody> }) {
  const { form, set, errors, register } = editor;

  return (
    <>
      <FormField
        label="이름"
        required
        value={form.label}
        onChange={(value) => set('label', value)}
        max={LINK_LIMITS.label}
        placeholder="예: GitHub"
        hint="푸터·Contact에 이 이름으로 보여요."
        error={errors.label}
        inputRef={register('label')}
      />
      <FormField
        label="주소"
        required
        type="url"
        value={form.url}
        onChange={(value) => set('url', value)}
        max={LINK_LIMITS.url}
        placeholder="https://github.com/아이디"
        hint="https:// 로 시작하는 주소. 이메일은 프로필에서 관리해요."
        error={errors.url}
        inputRef={register('url')}
      />
    </>
  );
}
