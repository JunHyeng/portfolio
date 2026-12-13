import { QueryClientProvider } from '@tanstack/react-query';
import { useState } from 'react';
import { Navigate, Route, Routes } from 'react-router';
import RequireAuth from './auth/RequireAuth';
import AdminLayout from './layout/AdminLayout';
import CareersPage from './pages/CareersPage';
import ComingSoonPage from './pages/ComingSoonPage';
import DashboardPage from './pages/DashboardPage';
import LoginPage from './pages/LoginPage';
import ProjectEditPage from './pages/ProjectEditPage';
import ProjectListPage from './pages/ProjectListPage';
import ProfilePage from './pages/ProfilePage';
import { createQueryClient } from './queryClient';
import { useNoIndex } from './useAdminMeta';

/**
 * 관리자 화면 (App.tsx에서 lazy 로딩 — 사용자 화면 번들에는 들어가지 않음).
 * /admin/login 말고는 모두 로그인 필요(RequireAuth) + 공통 틀(AdminLayout).
 * 아직 없는 화면은 ComingSoonPage — T13·T14에서 하나씩 교체.
 */
export default function AdminApp() {
  useNoIndex();
  const [queryClient] = useState(createQueryClient);

  return (
    <QueryClientProvider client={queryClient}>
      <Routes>
        <Route path="login" element={<LoginPage />} />
        <Route element={<RequireAuth />}>
          <Route element={<AdminLayout />}>
            <Route index element={<DashboardPage />} />
            <Route path="projects" element={<ProjectListPage />} />
            <Route path="projects/:id" element={<ProjectEditPage />} />
            <Route path="profile" element={<ProfilePage />} />
            <Route path="careers" element={<CareersPage />} />
            <Route path="skills" element={<ComingSoonPage title="기술 스택" task="T14-3" />} />
            <Route path="links" element={<ComingSoonPage title="링크" task="T14-3" />} />
            <Route path="*" element={<Navigate to="/admin" replace />} />
          </Route>
        </Route>
      </Routes>
    </QueryClientProvider>
  );
}
