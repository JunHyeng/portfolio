# Akin Portfolio

**이준형(JunHyung Lee)의 백엔드 개발자 포트폴리오 사이트**입니다.
채용 담당자가 보는 **사용자 화면**, 제가 콘텐츠를 직접 고치는 **관리자 화면**, 둘을 잇는 **Spring Boot API**로 이루어져 있습니다.

**🔗 사이트: https://portfolio-orcin-six-24.vercel.app**

> 이 프로젝트는 **AI(Claude)와 협업해서** 만들었습니다. 저는 기획·결정·검수·배포 설정을 맡았고, 코드는 제 지시와 설계 문서를 바탕으로 Claude Code가 작성했습니다. 자세한 역할 구분은 [내가 한 일과 AI 협업](#내가-한-일과-ai-협업)에 적었습니다.

---

## 화면

| 메인 | About |
|---|---|
| ![메인 화면 — 이름 타이포와 소개 글래스 카드](assets/readme/home.jpg) | ![About 화면 — 소개 문장과 사진 카드](assets/readme/about.jpg) |

| Contact | 모바일 (375px) |
|---|---|
| ![Contact 화면 — 이메일 복사·메일 열기 카드](assets/readme/contact.jpg) | ![모바일 메인 화면](assets/readme/home-mobile.jpg) |

**관리자 화면** (로그인이 필요해서 Figma 시안으로 대신 보여 드립니다. 시안에는 가상 정보가 들어 있습니다.)

| 대시보드 · 방문 통계 | 프로젝트 작성·수정 |
|---|---|
| ![관리자 대시보드 시안 — 방문 수 카드, 7일 그래프, 회사 링크 방문 표](assets/readme/admin-dashboard-mockup.jpg) | ![프로젝트 수정 화면 시안 — 마크다운 입력과 이미지 업로드](assets/readme/admin-edit-mockup.jpg) |

- 디자인 시안: [Figma — Akin Portfolio Wireframe](https://www.figma.com/design/agGdtSmhfh17vbrZLjeGxF/Akin-Portfolio---Wireframe?node-id=3-91) · [Behance](https://www.behance.net/bd5dc258)

---

## 핵심 포인트

| | 내용 |
|---|---|
| **빠른 첫 화면** | 사용자 화면은 빌드할 때 데이터를 받아 **페이지별 HTML을 미리 만들어 둔 정적 사이트**입니다. 무료 API 서버가 잠들어 있어도 방문자는 기다리지 않습니다. |
| **직접 관리하는 콘텐츠** | 프로젝트·프로필·경력·자격증·기술·링크를 관리자 화면에서 고치고, **[사이트에 반영]** 버튼을 누르면 1~2분 뒤 사이트가 다시 만들어집니다. |
| **쿠키 없는 방문 통계** | IP·브라우저 정보 원본을 저장하지 않고, 하루 단위 salt로 만든 해시로만 순방문자를 추정합니다. `?ref=회사명` 링크로 어느 회사에서 봤는지 알 수 있습니다. |
| **접근성·반응형 기준** | KWCAG 2.2 / WCAG 2.2 AA 기준을 정해 두고 자동 검사했습니다. axe 위반 0(24개 화면), HTML 검증 오류 0, 320~1920px 가로 넘침 0. |
| **SEO** | 페이지마다 title·description·OG 이미지·canonical, `sitemap.xml`·`robots.txt`를 빌드 때 생성합니다. |
| **비용 0원** | Vercel · Render · Aiven PostgreSQL · Cloudinary 무료 요금제로 운영합니다. |

---

## 기술 스택

| 영역 | 사용 |
|---|---|
| 프론트엔드 | Vite · React 18 · TypeScript · React Router · GSAP · Lenis · TanStack Query |
| 백엔드 | Java 25 · Spring Boot 4.2 · Spring Security (JWT) · Spring Data JPA · Flyway |
| DB · 파일 | PostgreSQL (Aiven) · H2 (개발용) · Cloudinary (이미지·이력서 PDF) |
| 배포 | Vercel (프론트) · Render Docker (API) · GitHub 연동 자동 배포 |
| 품질 | ESLint (jsx-a11y) · Vitest · JUnit / MockMvc · Playwright + axe-core · Lighthouse |
| 디자인 · 도구 | Figma · IntelliJ IDEA · Obsidian (문서) · Claude Code |

---

## 구조

### 전체 구조

```mermaid
flowchart LR
  visitor([채용 담당자]) -->|정적 HTML·JS| vercel[Vercel<br/>사용자 화면 + /admin]
  admin([관리자 = 나]) -->|/admin 로그인·수정| vercel
  vercel -. "관리자 API (JWT)" .-> api[Render<br/>Spring Boot API]
  vercel -. "방문 기록 (보내고 잊기)" .-> api
  api --> db[(Aiven<br/>PostgreSQL)]
  api --> files[(Cloudinary<br/>이미지·PDF)]
```

- **사용자 화면**은 API를 실시간으로 부르지 않습니다. 예외는 응답을 기다리지 않는 방문 기록 전송 하나뿐입니다.
- **관리자 화면**만 로그인(JWT) 후 API를 불러 데이터를 읽고 씁니다.

### 콘텐츠가 사이트에 반영되는 흐름

```mermaid
sequenceDiagram
  participant 나 as 관리자 화면
  participant API as Spring Boot API (Render)
  participant V as Vercel
  나->>API: 내용 저장 (DB에 기록)
  나->>API: [사이트에 반영] 클릭
  API->>V: Deploy Hook 호출 (1분에 1번까지)
  V->>API: 빌드 중 공개 데이터 요청 (GET /api/public/content)
  API-->>V: 공개된 프로젝트·프로필 등 JSON
  V->>V: 페이지별 HTML·sitemap 만들기 → 배포
```

코드를 GitHub에 올리면(push) Vercel은 프론트를, Render는 `backend/` 폴더가 바뀐 경우에만 API를 자동으로 다시 배포합니다.

### 폴더

```
frontend/    사용자 화면 + 관리자 화면 (src/admin은 따로 지연 로딩)
  scripts/   빌드 때 데이터 받기·HTML 미리 만들기·품질 테스트
backend/     Spring Boot API (domain/<도메인>: Controller → Service → Repository)
docs/        기획·설계·작업 기록 문서 (Obsidian 보관함, 이 프로젝트의 문서 원본)
render.yaml  Render 서버 설정 (Blueprint)
```

---

## 내가 한 일과 AI 협업

이 사이트는 **제가 무엇을 만들지 정하고 확인하는 역할**, **Claude가 설계 문서와 코드를 작성하는 역할**로 나눠 만들었습니다. 코드를 직접 타이핑하지는 않았지만, 모든 단계의 방향을 정하고 결과를 확인했습니다.

**제가 한 일**
- **기획**: 목적(채용 담당자용 + 직접 관리하는 관리자), 페이지 구성, 디자인 방향(Midnight Purple, 글래스모피즘), 메인 카드 휠(손그림 시안) 결정
- **결정과 검수**: 기술 스택(Spring Boot + JPA, 무료 클라우드)부터 화면 세부까지 230여 건의 결정을 [결정 기록](docs/9-결정과%20질문/9-2%20결정%20기록.md)에 남기며 진행했고, 작업마다 화면·동작을 확인했습니다
- **진행 관리**: 전체를 약 55개 작업으로 나눈 [스프린트 계획](docs/3-개발/3-6%20스프린트%20계획.md)을 따라 하루 단위로 진행 ([작업 기록](docs/5-작업기록))
- **배포·운영 설정**: GitHub·Vercel·Render·Aiven·Cloudinary 계정과 환경변수 설정, 실제 콘텐츠 입력
- **테스트**: 반응형·접근성 자동 테스트 결과 확인, 실기기·키보드·화면 읽기 프로그램 확인

**AI(Claude)가 한 일**
- 기획 문서·설계 문서(API 명세, 데이터 구조, 컴포넌트 명세 등) 초안 작성
- 프론트엔드·백엔드 코드와 테스트 작성 (Claude Code)
- Figma 시안 작성 보조

**이 프로젝트로 배운 것**
- 프론트·백엔드·DB·배포가 어떻게 이어져 하나의 서비스가 되는지
- 무료 서버의 한계(잠듦)를 정적 빌드 구조로 피하는 방법
- AI에게 일을 맡길 때 **작업을 작게 나누고, 기준(문서)을 먼저 정하고, 결과를 확인하는 것**이 품질을 좌우한다는 점

---

## 내 PC에서 실행하기

필요한 것: **Node.js 22.12 이상**, **JDK 25**

```bash
# 1) 백엔드 — 개발용 메모리 DB(H2)로 http://localhost:8080 에서 실행
cd backend
./gradlew bootRun

# 2) 프론트 — http://localhost:5173 (관리자는 /admin)
cd frontend
npm install
npm run dev
```

- API 주소(`CONTENT_API_URL`)를 주지 않으면 프론트는 샘플 데이터(`src/content/content.sample.json`)로 동작합니다.
- 개발용 관리자 계정은 `backend/src/main/resources/application-dev.yml`에 있습니다 (개발 환경 전용).

| 명령 | 하는 일 |
|---|---|
| `npm run build` | 데이터 받기 → 타입 검사 → 번들 → 페이지별 HTML·sitemap·robots 만들기 |
| `npm run lint` / `npm test` | ESLint (접근성 규칙 포함) / Vitest |
| `npm run qa:responsive` / `npm run qa:a11y` | 반응형 측정 / 접근성 검사 (Playwright + axe) |
| `./gradlew test` | 백엔드 테스트 |

배포 설정과 환경변수 목록은 [3-7 배포와 품질 체크리스트](docs/3-개발/3-7%20배포와%20품질%20체크리스트.md)에 있습니다. 비밀번호·키 같은 비밀값은 저장소에 두지 않고 Vercel·Render 환경변수로만 넣습니다.

---

## 문서

설계와 진행 과정은 모두 [`docs/`](docs/홈.md)에 있습니다. 처음 보신다면 [1-1 프로젝트 개요](docs/1-기획/1-1%20프로젝트%20개요.md) → [3-1 기술 스택과 아키텍처](docs/3-개발/3-1%20기술%20스택과%20아키텍처.md) 순서를 추천합니다.

## 연락

- Email: ksna0303@naver.com
- GitHub: https://github.com/JunHyeng
