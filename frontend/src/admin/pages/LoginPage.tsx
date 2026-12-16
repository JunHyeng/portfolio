import { useMutation } from '@tanstack/react-query';
import { useId, useRef, useState, type FormEvent } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router';
import GlassCard from '../../components/ui/GlassCard';
import { ApiError } from '../api/apiError';
import ServerWakeBanner from '../components/ServerWakeBanner';
import type { LoginLocationState } from '../auth/RequireAuth';
import { tokenStore } from '../auth/tokenStore';
import useAuth from '../auth/useAuth';
import useAdminMeta from '../useAdminMeta';
import styles from './LoginPage.module.css';

type Field = 'username' | 'password';
type FieldErrors = Partial<Record<Field, string>>;

const EMPTY_MESSAGES: Record<Field, string> = {
  username: '아이디를 입력해 주세요.',
  password: '비밀번호를 입력해 주세요.',
};

/** 로그인 뒤 돌아갈 곳 — 관리자 주소만 (다른 곳으로 보내는 링크 방지) */
function safeFrom(state: unknown): string {
  const from = (state as LoginLocationState | null)?.from;
  return from && from.startsWith('/admin') && !from.startsWith('/admin/login') ? from : '/admin';
}

/** /admin/login — 아이디·비밀번호 (3-10 7.3.x: 레이블, 글자로 된 오류, 자동완성 허용) */
export default function LoginPage() {
  useAdminMeta('로그인');
  const { isLoggedIn, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const id = useId();
  const usernameRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);

  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  // 만료로 튕겨 왔으면 한 번만 안내
  const [expiredNotice] = useState(() => tokenStore.takeExpiredNotice());

  const mutation = useMutation({
    mutationFn: ({ username, password }: { username: string; password: string }) =>
      login(username, password),
    onSuccess: () => navigate(safeFrom(location.state), { replace: true }),
    onError: (error) => {
      if (error instanceof ApiError && error.fieldErrors.length > 0) {
        const messages = error.fieldMessages();
        setFieldErrors({ username: messages.username, password: messages.password });
        (messages.username ? usernameRef : passwordRef).current?.focus();
        return;
      }
      setFormError(error.message);
      passwordRef.current?.select();
      passwordRef.current?.focus();
    },
  });

  if (isLoggedIn && !mutation.isPending && !mutation.isSuccess) {
    return <Navigate to={safeFrom(location.state)} replace />;
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (mutation.isPending) return;
    const form = new FormData(event.currentTarget);
    const username = String(form.get('username') ?? '').trim();
    const password = String(form.get('password') ?? '');

    const errors: FieldErrors = {};
    if (!username) errors.username = EMPTY_MESSAGES.username;
    if (!password) errors.password = EMPTY_MESSAGES.password;
    setFieldErrors(errors);
    setFormError(null);
    if (errors.username || errors.password) {
      (errors.username ? usernameRef : passwordRef).current?.focus();
      return;
    }
    mutation.mutate({ username, password });
  };

  const describedBy = (field: Field) => (fieldErrors[field] ? `${id}-${field}-error` : undefined);

  return (
    <main className={styles.page}>
      <GlassCard className={styles.card} radius="var(--radius-card)">
        <p className={styles.brand}>
          Akin <span className={styles.badge}>ADMIN</span>
        </p>
        <h1 className={styles.title}>관리자 로그인</h1>

        {/* 뜨자마자 /api/health로 잠든 서버를 미리 깨우고, 기다리는 동안 안내 (결과는 대시보드가 이어 받음) */}
        <ServerWakeBanner variant="inline" />

        {expiredNotice && !formError && (
          <p className={styles.notice} role="status">
            로그인이 만료되었습니다. 다시 로그인해 주세요.
          </p>
        )}
        {formError && (
          <p className={styles.formError} role="alert">
            {formError}
          </p>
        )}

        <form className={styles.form} onSubmit={handleSubmit} noValidate>
          <div className={styles.field}>
            <label htmlFor={`${id}-username`}>아이디</label>
            <input
              ref={usernameRef}
              id={`${id}-username`}
              name="username"
              type="text"
              autoComplete="username"
              autoCapitalize="none"
              spellCheck={false}
              aria-invalid={fieldErrors.username ? true : undefined}
              aria-describedby={describedBy('username')}
            />
            {fieldErrors.username && (
              <p id={`${id}-username-error`} className={styles.fieldError}>
                {fieldErrors.username}
              </p>
            )}
          </div>

          <div className={styles.field}>
            <label htmlFor={`${id}-password`}>비밀번호</label>
            <input
              ref={passwordRef}
              id={`${id}-password`}
              name="password"
              type="password"
              autoComplete="current-password"
              aria-invalid={fieldErrors.password ? true : undefined}
              aria-describedby={describedBy('password')}
            />
            {fieldErrors.password && (
              <p id={`${id}-password-error`} className={styles.fieldError}>
                {fieldErrors.password}
              </p>
            )}
          </div>

          <button className={styles.submit} type="submit" aria-disabled={mutation.isPending}>
            {mutation.isPending ? '로그인 중…' : '로그인'}
          </button>
        </form>
      </GlassCard>
    </main>
  );
}
