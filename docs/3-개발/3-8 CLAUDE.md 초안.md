---
title: CLAUDE.md 초안
tags: [개발, claude-code]
---

# 3-8 CLAUDE.md 초안

> `CLAUDE.md`는 Claude Code가 **대화를 시작할 때 자동으로 읽는 규칙 파일**이에요. 짧을수록 사용량을 아낍니다. 3개로 나눠서, 작업하는 폴더의 것만 추가로 읽히게 해요.
>
> - **실제로 쓰이는 건 저장소(`D:\portfolio-site\portfolio`)의 파일 3개**: `CLAUDE.md`, `frontend/CLAUDE.md`, `backend/CLAUDE.md`. 이 문서는 내용을 한눈에 보기 위한 **사본**이에요.
> - 규칙 파일을 고치면 이 사본도 같이 맞춥니다 (루트 CLAUDE.md 문서 관리 규칙). 아래는 **2026-12-12 기준** 내용.
> - 처음(T1-4)에는 이 문서의 코드블록을 복사해 파일을 만들었지만, 지금은 반대로 **파일이 기준**이고 이 문서가 따라갑니다.

## 1. `CLAUDE.md` (저장소 루트, 공통)
```markdown
# Akin Portfolio — 이준형(JunHyung Lee) 포트폴리오

> **모든 답변·설명·커밋 메시지 설명은 한국어로 작성한다.**

- 채용 담당자용 사용자 화면 + 내가 쓰는 관리자(CRUD) 화면 + Spring Boot API
- frontend/: Vite React TS, GSAP, Vercel / backend/: Java 25 Spring Boot 4.2, JPA, PostgreSQL, Render
- 사용자 화면은 빌드 때 /api/public/content 를 받아 정적으로 만든다 (런타임 API 호출 금지 — 예외: 방문 기록 sendBeacon "보내고 잊기", 응답을 기다리지 않음)

## 문서 (필요한 부분만 읽기)
docs/ 폴더: 1-6 디자인 가이드, 1-7 인터랙션 기획(Works는 B안 카드 휠), 1-8 관리자 기능 기획,
3-2 폴더 구조와 코딩 규칙, 3-3 컴포넌트 명세, 3-4 애니메이션 구현 명세,
3-5 데이터 구조, 3-9 API 명세, 3-6 스프린트 계획(작업 ID), 3-10 품질 기준, 5-작업기록(날짜별)

## 문서 관리 규칙
- **docs/ 폴더가 유일한 문서 원본**이다 (2026-12-10부터)
- 작업을 끝낼 때마다 실제 코드에 맞게 관련 docs 문서를 고친다 (3-6 스프린트 계획의 ✅ 포함)
- `docs/5-작업기록/오늘날짜.md` (예: 2026-12-10.md)에 무엇을, 왜 바꿨는지 한 줄씩 추가한다 (없으면 새로 만든다)
- 작업기록 파일을 **새로 만들면** `docs/홈.md`의 "5. 작업 기록"에 `[[날짜]]` 링크를 추가한다
- 구현 방식을 바꾸거나 기획·명세와 다르게 결정하면 `docs/9-결정과 질문/9-2 결정 기록.md`에도 한 줄 추가한다 (날짜 | 결정 | 이유 | 상태)
- CLAUDE.md(루트·frontend·backend)를 고치면 `docs/3-개발/3-8 CLAUDE.md 초안.md`의 사본도 같이 맞춘다
- `D:\portfolio-site\_보관-초기기획` 은 읽거나 고치지 않는다

## 공통 규칙
- **모든 작업은 docs/3-개발/3-10 품질 기준을 지킨다** (웹 접근성 KWCAG 2.2·WCAG 2.2 AA, 반응형, 웹표준). `npm run lint`(jsx-a11y 포함) 통과가 완료 조건
- 요청받은 작업 범위만 수정. 관련 없는 리팩터링 금지
- 비밀값(비밀번호, 키, DB 정보)은 코드에 쓰지 말고 환경변수로
- 커밋: "feat(fe|be|docs): 한국어 설명"
- 사용자는 Claude Code 초보: 한국어로 쉽게 설명, 명령어는 왜 쓰는지 한 줄
- 작업 끝: 바뀐 파일 목록 + 확인 방법 안내
```

## 2. `frontend/CLAUDE.md`
```markdown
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
```

## 3. `backend/CLAUDE.md`
```markdown
# Backend
- 명령: ./gradlew bootRun (dev 프로필, H2) / ./gradlew test
- 패키지: com.akin.portfolio.domain.<도메인>, global/
- Controller → Service → Repository. Entity 직접 반환 금지, DTO는 record
- Entity에 setter 금지, 의미 있는 메서드 사용
- Entity 바꾸면 Flyway SQL 추가 (ddl-auto: validate)
- 예외는 BusinessException(ErrorCode) → GlobalExceptionHandler
- 새 기능마다 Service 테스트, 주요 API는 MockMvc 테스트
```

## 바뀐 내력
| 날짜 | 바뀐 것 |
|---|---|
| 2026-12-10 | 첫 초안 → T1-4에서 파일 3개로 만듦 |
| 2026-12-10 | 루트: 한국어 답변 규칙, docs 단일 원본·작업기록 규칙 추가 ([[9-2 결정 기록]]) |
| 2026-12-12 | 루트: 3-10 품질 기준 규칙(jsx-a11y 포함 lint 통과), 문서 목록에 3-10, 새 작업기록은 홈.md에 링크, 결정은 9-2에, CLAUDE.md를 고치면 이 사본도 맞춤 |
| 2026-12-15 | frontend: 시안 경로 `svg-v2/` → `svg/`(미리보기는 png/) — 화면 이미지 정리에 맞춤 |
