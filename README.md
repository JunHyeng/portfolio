# Akin Portfolio

이준형(JunHyung Lee) 백엔드 개발자 포트폴리오 — 채용 담당자가 보는 **사용자 화면**, 내용을 고치는 **관리자 화면**, 둘을 잇는 **Spring Boot API**로 이루어져 있습니다.

- 사이트: https://portfolio-orcin-six-24.vercel.app
- API: https://akin-portfolio-api.onrender.com (`/api/health`)

## 아키텍처

```mermaid
flowchart LR
  visitor([채용 담당자]) -->|정적 HTML·JS| vercel[Vercel<br/>사용자 화면 + /admin]
  admin([관리자]) -->|/admin 로그인·수정| vercel
  vercel -. "관리자 API (JWT)" .-> api[Render<br/>Spring Boot API]
  vercel -. "방문 기록 sendBeacon" .-> api
  api --> db[(Aiven<br/>PostgreSQL)]
  api --> files[(Cloudinary<br/>이미지·이력서 PDF)]
  api -->|"[사이트에 반영] → Deploy Hook"| build[Vercel 빌드]
  build -->|"GET /api/public/content"| api
  build -->|"페이지별 HTML 미리 그리기<br/>sitemap·robots"| vercel
```

- **사용자 화면은 빌드 때 만들어진 정적 파일**입니다. 빌드가 공개 데이터를 한 번 받아(`scripts/fetch-content.mjs`) 페이지마다 HTML을 미리 그려 둡니다(`scripts/prerender.mjs`). 그래서 방문자는 API 서버가 잠들어 있어도 기다리지 않고, 검색 엔진·공유 미리보기는 페이지별 제목·설명·OG 이미지를 읽습니다.
- 관리자가 내용을 고치고 **[사이트에 반영]**을 누르면 API가 Vercel Deploy Hook을 불러 다시 빌드합니다(약 1~2분).
- 런타임에 API를 부르는 것은 관리자 화면과, 응답을 기다리지 않는 방문 기록뿐입니다.

## 기술

| 영역 | 사용 |
|---|---|
| 프론트 | Vite · React 18 · TypeScript · React Router · GSAP · Lenis · TanStack Query |
| 백엔드 | Java 25 · Spring Boot 4.2 · Spring Security(JWT) · JPA · Flyway |
| 인프라 | Vercel(프론트) · Render Docker(API) · Aiven PostgreSQL · Cloudinary |
| 품질 | ESLint(jsx-a11y) · Vitest · JUnit/MockMvc · KWCAG 2.2 / WCAG 2.2 AA 기준 |

## 폴더

```
frontend/   사용자 화면 + 관리자 화면 (src/admin은 따로 지연 로딩)
backend/    Spring Boot API (Controller → Service → Repository)
docs/       기획·설계·개발 문서 (이 저장소의 문서 원본)
render.yaml Render Blueprint (API 서버 설정)
```

## 내 PC에서 실행

필요한 것: Node.js 22.12 이상, JDK 25

```bash
# 백엔드 — dev 프로필(H2 메모리 DB)로 http://localhost:8080
cd backend
./gradlew bootRun

# 프론트 — http://localhost:5173 (관리자는 /admin)
cd frontend
npm install
npm run dev
```

- `CONTENT_API_URL`이 없으면 프론트는 샘플 데이터(`src/content/content.sample.json`)로 동작합니다.
- 실제 API 데이터로 빌드: `CONTENT_API_URL=https://akin-portfolio-api.onrender.com npm run build`

| 명령 | 하는 일 |
|---|---|
| `npm run build` | 데이터 받기 → 타입 검사 → 번들 → 페이지별 HTML·sitemap·robots 만들기 |
| `npm run lint` / `npm test` | ESLint(접근성 규칙 포함) / Vitest |
| `./gradlew test` | 백엔드 테스트 |

배포 설정과 환경변수는 [docs/3-개발/3-7 배포와 품질 체크리스트](docs/3-개발/3-7%20배포와%20품질%20체크리스트.md)에 있습니다. 비밀값은 저장소에 두지 않고 Vercel·Render 환경변수로만 넣습니다.
