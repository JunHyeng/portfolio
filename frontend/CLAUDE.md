# Frontend
- 명령: npm run dev / npm run build / npm run lint
- 개발 중 데이터: src/content/content.sample.json
- 색·크기는 src/styles/tokens.css 변수만 (Midnight Purple + 글래스 토큰), 카드는 GlassCard 사용
- 디자인 기준 1920px (콘텐츠 최대 1680), 1440·1280·768·375에서도 확인
- 시안: docs/2-화면설계/svg/*.svg (미리보기는 png/) (필요한 화면만 열어 보기)
- GSAP 플러그인 등록은 src/lib/gsap.ts만, 컴포넌트에서는 useGSAP()
- 모든 애니메이션 prefers-reduced-motion 대응, transform/opacity만
- 관리자 코드는 src/admin/ 안에만. 사용자 코드에서 import 금지
- any 금지, 파일 200줄 넘으면 분리
