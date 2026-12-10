# Akin Portfolio — 이준형(JunHyung Lee) 포트폴리오

> **모든 답변·설명·커밋 메시지 설명은 한국어로 작성한다.**

- 채용 담당자용 사용자 화면 + 내가 쓰는 관리자(CRUD) 화면 + Spring Boot API
- frontend/: Vite React TS, GSAP, Vercel / backend/: Java 25 Spring Boot 3, JPA, PostgreSQL, Render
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
