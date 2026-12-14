import { lazy, Suspense } from 'react';
import { Route, Routes } from 'react-router';
import RootLayout from './components/RootLayout';
import AboutPage from './pages/AboutPage';
import ContactPage from './pages/ContactPage';
import HomePage from './pages/HomePage';
import NotFoundPage from './pages/NotFoundPage';
import ProjectDetailPage from './pages/ProjectDetailPage';
import ProjectsPage from './pages/ProjectsPage';

// 관리자 화면은 지연 로딩 → 채용 담당자가 받는 번들에는 포함되지 않음
const AdminApp = lazy(() => import('./admin/AdminApp'));

// 주소 → 화면 연결. 브라우저(App의 BrowserRouter)와 빌드 때 프리렌더링(entry-server의 StaticRouter)이 같이 쓴다 (T16-4)
export default function AppRoutes() {
  return (
    <Routes>
      {/* 사용자용: 헤더·푸터를 감싸는 RootLayout 안에 각 페이지 */}
      <Route element={<RootLayout />}>
        <Route index element={<HomePage />} />
        <Route path="about" element={<AboutPage />} />
        <Route path="projects" element={<ProjectsPage />} />
        <Route path="projects/:slug" element={<ProjectDetailPage />} />
        <Route path="contact" element={<ContactPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>

      {/* 관리자용: /admin 아래 전체를 AdminApp이 담당 */}
      <Route
        path="admin/*"
        element={
          <Suspense fallback={null}>
            <AdminApp />
          </Suspense>
        }
      />
    </Routes>
  );
}
