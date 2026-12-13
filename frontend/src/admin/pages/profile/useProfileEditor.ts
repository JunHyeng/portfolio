import { useRef, useState, type FormEvent } from 'react';
import { ApiError } from '../../api/apiError';
import { useSaveProfile, type Profile } from '../../api/profile';
import { pendingStore } from '../../pendingChanges';
import useUnsavedWarning from '../../useUnsavedWarning';
import {
  firstProfileError,
  isProfileDirty,
  toProfileBody,
  toProfileField,
  toProfileForm,
  validateProfile,
  type ProfileErrors,
  type ProfileFieldName,
  type ProfileForm,
} from './profileForm';

export type ProfileMessage = { tone: 'ok' | 'error'; text: string } | null;

/**
 * 프로필 폼 상태와 저장 (T14-1) — 프로젝트 수정(useProjectEditor)과 같은 흐름.
 * 저장 → 화면 검사 → 서버 저장. 칸별 오류 + 첫 오류 칸 포커스, 요약은 alert.
 */
export default function useProfileEditor(profile: Profile) {
  const save = useSaveProfile();
  const initial = toProfileForm(profile);
  const [form, setForm] = useState<ProfileForm>(initial);
  const [saved, setSaved] = useState<ProfileForm>(initial);
  const [errors, setErrors] = useState<ProfileErrors>({});
  const [message, setMessage] = useState<ProfileMessage>(null);
  const fieldRefs = useRef(new Map<string, HTMLElement>());

  const dirty = isProfileDirty(form, saved);
  useUnsavedWarning(dirty && !save.isPending);

  const register = (name: ProfileFieldName) => (node: HTMLElement | null) => {
    if (node) fieldRefs.current.set(name, node);
    else fieldRefs.current.delete(name);
  };

  /** 이미지·PDF를 올리는 동안 다른 칸을 고쳐도 섞이지 않게 이전 값 기준으로 바꿈 */
  const set = (name: ProfileFieldName, value: string) => {
    setForm((current) => ({ ...current, [name]: value }));
  };

  const showErrors = (next: ProfileErrors) => {
    setErrors(next);
    setMessage({ tone: 'error', text: `입력 칸 ${Object.keys(next).length}곳을 확인해 주세요.` });
    const first = firstProfileError(next);
    if (first) requestAnimationFrame(() => fieldRefs.current.get(first)?.focus());
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (save.isPending) return;
    setMessage(null);
    const clientErrors = validateProfile(form);
    if (Object.keys(clientErrors).length > 0) {
      showErrors(clientErrors);
      return;
    }
    setErrors({});
    save.mutate(toProfileBody(form), {
      onSuccess: (result) => {
        const next = toProfileForm(result);
        setForm(next);
        setSaved(next);
        pendingStore.addSection('profile', '프로필 수정');
        setMessage({
          tone: 'ok',
          text: '저장했습니다. 사이트에는 [사이트에 반영]을 눌러야 보여요.',
        });
      },
      onError: (error) => {
        if (!(error instanceof ApiError)) return;
        const fieldErrors: ProfileErrors = {};
        for (const item of error.fieldErrors) {
          const name = toProfileField(item.field);
          if (name) fieldErrors[name] ??= item.message;
        }
        if (Object.keys(fieldErrors).length > 0) showErrors(fieldErrors);
        else setMessage({ tone: 'error', text: error.message });
      },
    });
  };

  return { form, set, errors, message, dirty, saving: save.isPending, register, handleSubmit };
}
