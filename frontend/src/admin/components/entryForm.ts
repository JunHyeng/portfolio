/**
 * "목록 + 옆 패널 편집" 화면 공용 (경력·자격증, T14-3 기술·링크도) — 폼 설정 모양과 검사 도우미.
 * 칸 이름은 글자로 다룬다 (오류 칸 포커스·서버 400 칸 연결).
 */
export type EntryErrors = Record<string, string>;

export type EntryFormConfig<F, B, Item> = {
  /** 새로 만들 때 빈 폼 */
  empty: F;
  fromItem: (item: Item) => F;
  /** 서버에 보낼 값 (앞뒤 공백 정리 등) */
  toBody: (form: F) => B;
  /** 서버와 같은 규칙으로 먼저 검사 — 칸 이름 → 문장 (id: 고치는 항목, 새로면 null — 중복 검사용) */
  validate: (form: F, id: number | null) => EntryErrors;
  /** 화면 순서 — 첫 오류 칸으로 포커스할 때 */
  order: string[];
  /** 서버 오류 칸 이름 → 폼 칸 (모르는 칸은 null) */
  fromServerField: (field: string) => string | null;
};

/** 필수·글자 수 검사 도우미 — 같은 칸은 첫 오류만 */
export function createRules(errors: EntryErrors) {
  return {
    required(name: string, value: string, message: string) {
      if (!errors[name] && !value.trim()) errors[name] = message;
    },
    max(name: string, value: string, limit: number, label: string) {
      if (!errors[name] && value.trim().length > limit) {
        errors[name] = `${label}은(는) ${limit.toLocaleString('ko-KR')}자 이하로 입력해 주세요.`;
      }
    },
  };
}

export function firstEntryError(order: string[], errors: EntryErrors): string | null {
  return order.find((name) => errors[name]) ?? null;
}

/** 저장한 값과 다른지 (값은 글자·참거짓만) */
export function isEntryDirty<F extends object>(form: F, saved: F): boolean {
  return (Object.keys(form) as (keyof F)[]).some((key) => form[key] !== saved[key]);
}
