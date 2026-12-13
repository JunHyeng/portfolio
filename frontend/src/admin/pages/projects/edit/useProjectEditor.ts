import { useRef, useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router';
import { ApiError } from '../../../api/apiError';
import { useSaveProject, type ProjectDetail } from '../../../api/projects';
import { pendingStore } from '../../../pendingChanges';
import useUnsavedWarning from '../../../useUnsavedWarning';
import {
  EMPTY_FORM,
  firstError,
  isDirty,
  toFieldName,
  toForm,
  toRequest,
  validate,
  type FieldName,
  type FormErrors,
  type ProjectForm,
  type SetField,
} from './projectForm';

export type EditorMessage = { tone: 'ok' | 'error'; text: string } | null;

/**
 * 프로젝트 작성·수정 폼 상태와 저장 (T13-2).
 * 저장 → 먼저 화면에서 검사 → 서버 저장. 칸별 오류는 칸 아래 + 첫 오류 칸으로 포커스, 요약은 alert.
 * 새 프로젝트를 저장하면 수정 주소로 바꾼다(비공개로 생성됨).
 */
export default function useProjectEditor(detail: ProjectDetail | null) {
  const navigate = useNavigate();
  const save = useSaveProject();
  const initial = detail ? toForm(detail) : EMPTY_FORM;
  const [form, setForm] = useState<ProjectForm>(initial);
  const [saved, setSaved] = useState<ProjectForm>(initial);
  const [errors, setErrors] = useState<FormErrors>({});
  const [message, setMessage] = useState<EditorMessage>(null);
  const fieldRefs = useRef(new Map<string, HTMLElement>());

  const dirty = isDirty(form, saved);
  useUnsavedWarning(dirty && !save.isPending);

  /** 입력칸 ref 등록 — 오류 칸으로 포커스할 때 */
  const register = (name: FieldName | 'images') => (node: HTMLElement | null) => {
    if (node) fieldRefs.current.set(name, node);
    else fieldRefs.current.delete(name);
  };

  /** 칸 하나 바꾸기 — 값, 또는 이전 값을 받아 새 값을 돌려주는 함수(이미지를 차례로 올릴 때) */
  const set: SetField = (name, value) => {
    setForm((current) => ({
      ...current,
      [name]: typeof value === 'function' ? value(current[name]) : value,
    }));
  };

  const showErrors = (next: FormErrors) => {
    setErrors(next);
    const count = Object.keys(next).length;
    setMessage({ tone: 'error', text: `입력 칸 ${count}곳을 확인해 주세요.` });
    const first = firstError(next);
    // 오류 글자가 그려진 다음 포커스 (MarkdownEditor는 오류가 생기면 [작성]으로 돌아옴)
    if (first) requestAnimationFrame(() => fieldRefs.current.get(first)?.focus());
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (save.isPending) return;
    setMessage(null);
    const clientErrors = validate(form);
    if (Object.keys(clientErrors).length > 0) {
      showErrors(clientErrors);
      return;
    }
    setErrors({});
    const body = toRequest(form);
    save.mutate(
      { id: detail?.id ?? null, body },
      {
        onSuccess: (result) => {
          const next = toForm(result);
          setForm(next);
          setSaved(next);
          if (!detail) {
            navigate(`/admin/projects/${result.id}`, { replace: true, state: { created: true } });
            return;
          }
          // 공개된 프로젝트만 사이트에 영향 — 반영 안 된 변경에 추가
          if (result.published) pendingStore.addEdit(result.id, result.title);
          setMessage({
            tone: 'ok',
            text: result.published
              ? '저장했습니다. 사이트에는 [사이트에 반영]을 눌러야 보여요.'
              : '저장했습니다. (비공개 프로젝트)',
          });
        },
        onError: (error) => {
          if (!(error instanceof ApiError)) return;
          if (error.code === 'SLUG_DUPLICATED') {
            showErrors({ slug: error.message });
            return;
          }
          const fieldErrors: FormErrors = {};
          for (const item of error.fieldErrors) {
            const name = toFieldName(item.field);
            if (name) fieldErrors[name] ??= item.message;
          }
          if (Object.keys(fieldErrors).length > 0) showErrors(fieldErrors);
          else setMessage({ tone: 'error', text: error.message });
        },
      },
    );
  };

  return {
    form,
    set,
    errors,
    message,
    setMessage,
    dirty,
    saving: save.isPending,
    register,
    handleSubmit,
  };
}
