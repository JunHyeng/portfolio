---
title: CLAUDE.md 초안
tags: [개발, claude-code]
---

# 3-8 CLAUDE.md 초안

> `CLAUDE.md`는 Claude Code가 **대화를 시작할 때 자동으로 읽는 규칙 파일**이에요. 짧을수록 사용량을 아낍니다. 3개로 나눠서, 작업하는 폴더의 것만 추가로 읽히게 해요. T1-4에서 그대로 복사해 넣습니다.

## 1. `code/CLAUDE.md` (공통)
```markdown
# Akin Portfolio — 이준형(JunHyung Lee) 포트폴리오

- 채용 담당자용 사용자 화면 + 내가 쓰는 관리자(CRUD) 화면 + Spring Boot API
- frontend/: Vite React TS, GSAP, Vercel / backend/: Java 25 Spring Boot, JPA, PostgreSQL, Render
- 사용자 화면은 빌드 때 /api/public/content 를 받아 정적으로 만든다 (런타임 API 호출 금지)

## 문서 (필요한 부분만 읽기)
docs/ 폴더: 1-6 디자인 가이드, 1-7 인터랙션 기획(Works는 B안 카드 휠), 1-8 관리자 기능 기획,
3-2 폴더 구조와 코딩 규칙, 3-3 컴포넌트 명세, 3-4 애니메이션 구현 명세,
3-5 데이터 구조, 3-9 API 명세, 3-6 스프린트 계획(작업 ID)

## 공통 규칙
- 요청받은 작업 범위만 수정. 관련 없는 리팩터링 금지
- 비밀값(비밀번호, 키, DB 정보)은 코드에 쓰지 말고 환경변수로
- 커밋: "feat(fe|be|docs): 한국어 설명"
- 사용자는 Claude Code 초보: 한국어로 쉽게 설명, 명령어는 왜 쓰는지 한 줄
- 작업 끝: 바뀐 파일 목록 + 확인 방법 안내
```

## 2. `code/frontend/CLAUDE.md`
```markdown
# Frontend
- 명령: npm run dev / npm run build / npm run lint
- 개발 중 데이터: src/content/content.sample.json
- 색·크기는 src/styles/tokens.css 변수만 (Midnight Purple + 글래스 토큰), 카드는 GlassCard 사용
- 디자인 기준 1920px (콘텐츠 최대 1680), 1440·1280·768·375에서도 확인
- 시안: docs/2-화면설계/svg-v2/*.svg (필요한 화면만 열어 보기)
- GSAP 플러그인 등록은 src/lib/gsap.ts만, 컴포넌트에서는 useGSAP()
- 모든 애니메이션 prefers-reduced-motion 대응, transform/opacity만
- 관리자 코드는 src/admin/ 안에만. 사용자 코드에서 import 금지
- any 금지, 파일 200줄 넘으면 분리
```

## 3. `code/backend/CLAUDE.md`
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
