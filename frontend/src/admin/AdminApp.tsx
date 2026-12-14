import { QueryClientProvider } from '@tanstack/react-query';
import { useState } from 'react';
import { Navigate, Route, Routes } from 'react-router';
import RequireAuth from './auth/RequireAuth';
import AdminLayout from './layout/AdminLayout';
import CareersPage from './pages/CareersPage';
import DashboardPage from './pages/DashboardPage';
import LinksPage from './pages/LinksPage';
import LoginPage from './pages/LoginPage';
import ProjectEditPage from './pages/ProjectEditPage';
import ProjectListPage from './pages/ProjectListPage';
import ProfilePage from './pages/ProfilePage';
import SkillsPage from './pages/SkillsPage';
import StatsPage from './pages/StatsPage';
import { createQueryClient } from './queryClient';
import { useNoIndex } from './useAdminMeta';

/**
 * 관리자 화면 (App.tsx에서 lazy 로딩 — 사용자 화면 번들에는 들어가지 않음).
 * /admin/login 말고는 모두 로그인 필요(RequireAuth) + 공통 틀(AdminLayout).
 * 아직 없는 화면이 생기면 ComingSoonPage로 자리를 잡아 둔다.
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
            <Route path="stats" element={<StatsPage />} />
            <Route path="projects" element={<ProjectListPage />} />
            <Route path="projects/:id" element={<ProjectEditPage />} />
            <Route path="profile" element={<ProfilePage />} />
            <Route path="careers" element={<CareersPage />} />
            <Route path="skills" element={<SkillsPage />} />
            <Route path="links" element={<LinksPage />} />
            <Route path="*" element={<Navigate to="/admin" replace />} />
          </Route>
        </Route>
      </Routes>
    </QueryClientProvider>
  );
}
