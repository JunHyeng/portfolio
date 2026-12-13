import { QueryClientProvider } from '@tanstack/react-query';
import { useState } from 'react';
import { Navigate, Route, Routes } from 'react-router';
import RequireAuth from './auth/RequireAuth';
import DashboardPage from './pages/DashboardPage';
import LoginPage from './pages/LoginPage';
import { createQueryClient } from './queryClient';
import { useNoIndex } from './useAdminMeta';

/**
 * 관리자 화면 (App.tsx에서 lazy 로딩 — 사용자 화면 번들에는 들어가지 않음).
 * /admin/login 말고는 모두 로그인 필요(RequireAuth). TanStack Query는 관리자 화면에서만 쓴다.
 */
export default function AdminApp() {
  useNoIndex();
  const [queryClient] = useState(createQueryClient);

  return (
    <QueryClientProvider client={queryClient}>
      <Routes>
        <Route path="login" element={<LoginPage />} />
        <Route element={<RequireAuth />}>
          <Route index element={<DashboardPage />} />
          <Route path="*" element={<Navigate to="/admin" replace />} />
        </Route>
      </Routes>
    </QueryClientProvider>
  );
}
