/** 서버 오류 응답 모양 (3-9 공통 오류) — { code, message, status, errors? } */
export type FieldError = { field: string; message: string };

type ErrorBody = {
  code?: unknown;
  message?: unknown;
  errors?: unknown;
};

/** 서버에 닿지 못함 (꺼져 있음·깨어나는 중·인터넷 끊김) */
export const NETWORK_ERROR = 'NETWORK_ERROR';

/**
 * API 실패 하나. 화면은 code로 경우를 나누고 message를 그대로 보여 준다
 * (서버 메시지는 이미 사용자용 한국어 문장).
 */
export class ApiError extends Error {
  readonly status: number;
  readonly code: string;
  readonly fieldErrors: FieldError[];

  constructor(status: number, code: string, message: string, fieldErrors: FieldError[] = []) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.fieldErrors = fieldErrors;
  }

  /** 입력칸 이름 → 메시지 (같은 칸에 여러 개면 첫 번째) */
  fieldMessages(): Record<string, string> {
    const result: Record<string, string> = {};
    for (const error of this.fieldErrors) {
      result[error.field] ??= error.message;
    }
    return result;
  }
}

function isFieldError(value: unknown): value is FieldError {
  if (typeof value !== 'object' || value === null) return false;
  const item = value as Record<string, unknown>;
  return typeof item.field === 'string' && typeof item.message === 'string';
}

/** 응답 본문(JSON이 아닐 수도 있음)을 ApiError로 */
export function toApiError(status: number, body: unknown): ApiError {
  const data = (typeof body === 'object' && body !== null ? body : {}) as ErrorBody;
  const code = typeof data.code === 'string' ? data.code : `HTTP_${status}`;
  const message =
    typeof data.message === 'string' && data.message
      ? data.message
      : `요청을 처리하지 못했습니다. (${status})`;
  const errors = Array.isArray(data.errors) ? data.errors.filter(isFieldError) : [];
  return new ApiError(status, code, message, errors);
}

export function networkError(): ApiError {
  return new ApiError(
    0,
    NETWORK_ERROR,
    '서버에 연결하지 못했습니다. 무료 서버가 깨어나는 중일 수 있어요(최대 1분). 잠시 뒤 다시 시도해 주세요.',
  );
}
