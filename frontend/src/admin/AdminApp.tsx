import { Route, Routes } from 'react-router';

// 관리자 화면 자리 (App.tsx에서 lazy 로딩). 로그인·레이아웃·각 페이지는 관리자 스프린트에서 구현
export default function AdminApp() {
  return (
    <Routes>
      <Route path="*" element={<p style={{ padding: 24 }}>Admin (준비 중)</p>} />
    </Routes>
  );
}
