import { useRef, useState, type FormEvent } from 'react';
import { ApiError } from '../api/apiError';
import type { ListItem, ListResource } from '../api/listResource';
import { pendingStore } from '../pendingChanges';
import useUnsavedWarning from '../useUnsavedWarning';
import { firstEntryError, isEntryDirty, type EntryErrors, type EntryFormConfig } from './entryForm';

/** 반영 안 된 변경에 남길 한 줄 (예: key 'careers', label '경력 수정') */
export type PendingSection = { key: string; label: string };

const DISCARD = '저장하지 않은 변경이 있어요. 버리고 계속할까요?';

/**
 * 옆 패널 편집 상태와 저장 (경력·자격증, T14-3 기술·링크도).
 * open(항목 | null=새로) → 폼 채움 · 저장 → 화면 검사 → 서버 저장(생성 POST / 수정 PUT).
 * 칸별 오류 + 첫 오류 칸 포커스, 요약은 alert. 저장 안 한 변경이 있으면 닫기·다른 항목 열기 전에 묻는다.
 */
export default function useEntryEditor<F extends object, B extends object>(
  resource: ListResource<B>,
  config: EntryFormConfig<F, B, ListItem<B>>,
  pending: PendingSection,
) {
  const save = resource.useSave();
  /** null = 닫힘, id null = 새로 만들기 */
  const [target, setTarget] = useState<{ id: number | null } | null>(null);
  const [form, setForm] = useState<F>(config.empty);
  const [saved, setSaved] = useState<F>(config.empty);
  const [errors, setErrors] = useState<EntryErrors>({});
  const [error, setError] = useState('');
  const fieldRefs = useRef(new Map<string, HTMLElement>());

  const dirty = target !== null && isEntryDirty(form, saved);
  useUnsavedWarning(dirty && !save.isPending);

  const canDiscard = () => !dirty || window.confirm(DISCARD);

  const reset = (next: F, id: number | null) => {
    setTarget({ id });
    setForm(next);
    setSaved(next);
    setErrors({});
    setError('');
    save.reset();
  };

  /** 열기 — 저장 안 한 변경을 버리지 않기로 하면 false */
  const open = (item: ListItem<B> | null): boolean => {
    if (!canDiscard()) return false;
    reset(item ? config.fromItem(item) : config.empty, item?.id ?? null);
    return true;
  };

  /** 닫기(취소·Esc·×) — 버리지 않기로 하면 false */
  const close = (): boolean => {
    if (save.isPending || !canDiscard()) return false;
    setTarget(null);
    return true;
  };

  const register = (name: string) => (node: HTMLElement | null) => {
    if (node) fieldRefs.current.set(name, node);
    else fieldRefs.current.delete(name);
  };

  const set = <K extends keyof F>(name: K, value: F[K]) => {
    setForm((current) => ({ ...current, [name]: value }));
  };

  const showErrors = (next: EntryErrors) => {
    setErrors(next);
    setError(`입력 칸 ${Object.keys(next).length}곳을 확인해 주세요.`);
    const first = firstEntryError(config.order, next);
    if (first) requestAnimationFrame(() => fieldRefs.current.get(first)?.focus());
  };

  /** 저장 — 성공하면 패널을 닫고 onSaved(저장된 항목, 새로 만들었는지) */
  const submit = (event: FormEvent, onSaved: (item: ListItem<B>, created: boolean) => void) => {
    event.preventDefault();
    if (!target || save.isPending) return;
    setError('');
    const clientErrors = config.validate(form, target.id);
    if (Object.keys(clientErrors).length > 0) {
      showErrors(clientErrors);
      return;
    }
    setErrors({});
    save.mutate(
      { id: target.id, body: config.toBody(form) },
      {
        onSuccess: (result) => {
          pendingStore.addSection(pending.key, pending.label);
          setTarget(null);
          onSaved(result, target.id === null);
        },
        onError: (failure) => {
          if (!(failure instanceof ApiError)) return;
          const fieldErrors: EntryErrors = {};
          for (const item of failure.fieldErrors) {
            const name = config.fromServerField(item.field);
            if (name) fieldErrors[name] ??= item.message;
          }
          if (Object.keys(fieldErrors).length > 0) showErrors(fieldErrors);
          else setError(failure.message);
        },
      },
    );
  };

  return {
    target,
    form,
    set,
    errors,
    error,
    dirty,
    saving: save.isPending,
    register,
    /** 패널이 열린 직후 첫 칸으로 */
    focusFirst: () => fieldRefs.current.get(config.order[0])?.focus(),
    open,
    close,
    /** 묻지 않고 닫기 (보고 있던 항목을 지웠을 때) */
    dismiss: () => setTarget(null),
    submit,
  };
}
