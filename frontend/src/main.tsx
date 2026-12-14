import { StrictMode } from 'react';
import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';
import './styles/tokens.css';
import './styles/reset.css';
import './styles/global.css';
import App from './App.tsx';

// #root 안에는 빌드 때 미리 그린 본문(검색 엔진용, T16-4)이 있을 수 있다 — 이어 붙이지(hydrate) 않고 새로 그려 바꾼다.
// 인트로 커튼·애니메이션 시작 상태가 브라우저마다 달라서 미리 그린 HTML과 맞출 수 없기 때문.
// 다 그린 뒤 index.html이 숨겨 둔 #root를 보이게 한다.
const root = createRoot(document.getElementById('root')!);
flushSync(() => {
  root.render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
});
document.documentElement.classList.remove('js-boot');
