---
title: Claude Code 사용 가이드
tags: [가이드, claude-code]
updated: 2026-12-10
---

# 4-1 Claude Code 사용 가이드 (Windows · Pro 요금제)

> 처음 써 보는 사람 기준으로, **설치 → 로그인 → 첫 작업(T1-1) → 매일 쓰는 루틴** 순서로 정리했어요.
> 공식 문서 기준(2026-12 확인): [설치](https://code.claude.com/docs/en/setup) · [빠른 시작](https://code.claude.com/docs/en/quickstart) · [Pro 요금제와 Claude Code](https://support.claude.com/en/articles/11145838-using-claude-code-with-your-pro-or-max-plan)

---

## 0. Claude Code가 뭐예요?
- 터미널(검은 명령창)에서 Claude와 대화하면 **Claude가 내 프로젝트 폴더의 파일을 직접 읽고, 만들고, 고치고, 명령어(npm, gradle, git)까지 실행**해 주는 도구
- 채팅(claude.ai)은 "코드를 알려 주는" 것, Claude Code는 "코드를 직접 짜서 파일에 넣어 주는" 것
- 이 프로젝트에서는 [[3-6 스프린트 계획]]의 작업(T1-1, T1-2 …)을 **하나씩 시키고, 결과를 확인하고, 커밋**하는 방식으로 씀

```mermaid
flowchart LR
  A[작업 하나 고르기<br/>3-6 스프린트] --> B[Claude Code에<br/>프롬프트 틀로 요청]
  B --> C[변경 내용 승인]
  C --> D[브라우저/테스트로 확인]
  D --> E[커밋 → /clear]
  E --> A
```

---

## 1. 설치 준비 (S0 · 한 번만)

| 프로그램 | 왜 필요? | 설치 | 확인 명령 |
|---|---|---|---|
| **Node.js LTS** | 프론트(React) 실행·빌드 | [nodejs.org](https://nodejs.org) → LTS 버전 설치 (기본 옵션) | `node -v` |
| **Git for Windows** | Claude Code가 Bash로 명령 실행, 버전 관리 | [git-scm.com/downloads/win](https://git-scm.com/downloads/win) (기본 옵션) | `git --version` |
| **JDK 25** | Spring Boot 실행 | [adoptium.net](https://adoptium.net) → Temurin 25 (LTS), 설치 중 "Set JAVA_HOME" 체크 | `java -version` |
| IntelliJ IDEA **Ultimate** | 프론트·백엔드 모두 편집 (설치됨, React·TS·Spring 지원) | – | – |
| GitHub Desktop | 커밋·푸시 (설치됨) | – | – |

> 확인 명령은 **설치 후 새로 연 PowerShell**에서 입력. 버전 숫자가 나오면 성공.

### PowerShell 여는 법
`Windows 키` → `PowerShell` 입력 → **Windows PowerShell** 클릭.
프롬프트가 `PS C:\Users\akin>` 처럼 **PS로 시작**하면 PowerShell이 맞아요.

---

## 2. Claude Code 설치

PowerShell에 아래 한 줄을 붙여 넣고 Enter (관리자 권한 필요 없음):
```powershell
irm https://claude.ai/install.ps1 | iex
```
- 다운로드 중에는 **진행 표시가 없어요.** 끝날 때까지 기다리기
- 끝나면 **PowerShell 창을 닫고 새로 열어서** 확인:
```powershell
claude --version
```
`2.x.x (Claude Code)` 처럼 버전이 나오면 성공. 문제가 있으면 `claude doctor` 로 진단.

| 이런 오류가 나면 | 원인 | 해결 |
|---|---|---|
| `'irm'은(는) 내부 또는 외부 명령...이 아닙니다` | CMD 창에서 실행함 | PowerShell에서 다시 |
| `claude`를 찾을 수 없음 | 설치 직후 PATH가 아직 반영 안 됨 | 창 닫고 새 PowerShell 열기, 그래도 안 되면 PC 재시작 |

> 설치 방식(네이티브)은 **백그라운드에서 자동 업데이트**돼요. 따로 업데이트할 필요 없음.

---

## 3. 로그인 (Pro 계정)

```powershell
claude
```
처음 실행하면 브라우저가 열림 → **지금 쓰는 Claude Pro 계정으로 로그인** → 터미널로 돌아오면 입력창이 나타남.

⚠️ **요금 폭탄 방지**
- 로그인 방식 선택이 나오면 **Claude 구독 계정(Pro)** 선택. "API 크레딧", "Console" 쪽은 선택하지 않기
- 중간에 API 크레딧 구매 안내가 떠도 **거절**
- 환경변수 `ANTHROPIC_API_KEY`는 절대 설정하지 않기 (설정되면 구독이 아니라 API 요금으로 청구됨)

---

## 4. 프로젝트 폴더 준비 (T0-4)

1. **GitHub Desktop** → File → New repository
   - Name: `portfolio`
   - Local path: `D:\portfolio-site` → 결과적으로 `D:\portfolio-site\portfolio` 폴더가 생김
   - (문서에서 `code` 라고 부르는 폴더가 이 `portfolio` 폴더예요)
   - Git ignore: **Node**, License: 없음 → Create → **Publish repository** (Private 체크 해제 = 공개 저장소 → 채용 담당자가 코드를 볼 수 있음)
2. 그 폴더에서 Claude Code 시작:
```powershell
cd D:\portfolio-site\portfolio
claude
```
> 💡 **IntelliJ에서 쓰기 (추천)**
> 1. PATH를 새로 등록했다면 IntelliJ를 **완전히 종료 후 재실행**
> 2. **File → Open** → `D:\portfolio-site\portfolio` → Trust Project
> 3. **Alt+F12** (Terminal) → `claude`
> 4. 신뢰 질문에 **Yes, I trust this folder**
>
> 왼쪽 프로젝트 트리에서 파일이 바뀌는 걸 바로 볼 수 있고, 변경 사항은 **Commit 창(Ctrl+K)** 에서 비교해 볼 수 있어요.

---

## 5. 화면과 기본 조작

```
╭───────────────────────────────╮
│ Claude Code  · 모델 · 폴더 경로   │  ← 위쪽: 버전/모델/현재 폴더
╰───────────────────────────────╯
> 여기에 한국어로 요청 입력          ← 입력창
```

| 조작 | 하는 일 |
|---|---|
| 그냥 한국어로 입력 + Enter | 요청 |
| 승인 질문(파일 수정/명령 실행) | **Yes** = 이번만 허용 / 항상 허용 / **No** = 거절하고 다른 방법 요청 |
| `Shift+Tab` | **권한 모드 전환** (매번 묻기 ↔ 자동 수정 허용 ↔ 계획만 세우기). 처음엔 기본(매번 묻기) 추천 |
| `Esc` | Claude가 작업 중일 때 멈추기 |
| `↑` | 이전에 보낸 요청 다시 불러오기 |
| `/` 입력 | 사용할 수 있는 명령 목록 보기 |
| 여러 줄 입력 | `\` 입력 후 Enter (또는 메모장에 써서 붙여넣기) |

### 꼭 쓰는 명령어
| 어디서 | 명령 | 하는 일 |
|---|---|---|
| PowerShell | `claude` | 시작 |
| PowerShell | `claude -c` | 이 폴더에서 **마지막 대화 이어서** |
| PowerShell | `claude -r` | 예전 대화 골라서 이어서 |
| Claude Code 안 | `/help` | 도움말 |
| Claude Code 안 | `/clear` | **새 대화 시작** (작업 1개 끝날 때마다!) |
| Claude Code 안 | `/resume` | 이전 대화 다시 열기 |
| Claude Code 안 | `/status` | 남은 사용량 등 상태 확인 |
| Claude Code 안 | `/login` | 계정 다시 로그인 |
| Claude Code 안 | `/exit` | 종료 (또는 Ctrl+D 두 번) |

---

## 6. Pro 사용량 관리 ⭐

- Pro는 **5시간 단위 한도 + 주간 한도**가 있고, **claude.ai 채팅과 같이 깎여요** (IDE에서 쓴 것도 포함)
- 한도에 걸리면 리셋될 때까지 기다려야 함. 작업 도중 걸리면 "Usage limit reached · wrapping up"이 뜨며 진행 중인 단계만 마무리될 수 있음
- `/status`로 남은 양 확인

**아끼는 습관** ([[3-6 스프린트 계획]] 원칙과 동일)
1. **작업 1개 = 대화 1개** → 끝나면 커밋하고 `/clear`
2. 요청에 **읽을 문서·파일을 콕 집어** 주기 (`docs/3-4 애니메이션 구현 명세.md 의 I-04만 참고해`)
3. 개발 작업하는 날은 claude.ai 채팅을 줄이기 (같은 한도를 씀)
4. 같은 오류로 3번 넘게 반복 요청하지 않기 → 오류 메시지를 복사해서 질문 방식을 바꾸기
5. 스크린샷 첨부는 꼭 필요할 때만

---

## 7. 첫 작업 따라 하기 — T1-1 프론트 뼈대

### ① 시작 전: 문서는 이미 저장소 안에 있음 (2026-12-10 완료)
> **지금 방식 — 문서 원본은 저장소의 `docs/` 하나뿐**이에요. ([[9-2 결정 기록]] 2026-12-10)
> - 처음엔 `D:\portfolio-site`(Obsidian)의 기획 문서를 `docs/`로 복사하고, 고칠 때마다 동기화해 달라고 요청하는 방식이었어요. **이 방식은 끝났습니다.**
> - 예전 문서는 `D:\portfolio-site\_보관-초기기획`으로 옮겨 두었고 **읽지도 고치지도 않아요**. 복사·동기화 요청도 하지 않습니다.
> - 문서를 볼 때는 `docs/` 폴더를 IntelliJ나 Obsidian으로 여세요. Obsidian으로 보려면 `D:\portfolio-site\portfolio\docs`를 보관함(vault)으로 엽니다.
> - 문서를 고치는 건 Claude Code가 해요. 작업이 끝날 때마다 관련 docs 문서, `5-작업기록/오늘날짜.md`, 필요하면 `9-2 결정 기록`을 갱신합니다 (루트 `CLAUDE.md` 문서 관리 규칙).
> - `CLAUDE.md` 3개(루트·frontend·backend)는 저장소에 있는 파일이 기준이고, [[3-8 CLAUDE.md 초안]]은 그 사본이에요.

새로 시작하는 대화에서 할 일은 없어요. 바로 ②처럼 작업 ID로 요청하면 Claude Code가 `CLAUDE.md`를 읽고 필요한 `docs/` 문서를 찾아봅니다.

### ② `/clear` 후 T1-1 요청
```
[작업] T1-1 프론트엔드 뼈대 만들기
[참고] docs/3-개발/3-1 기술 스택과 아키텍처.md 의 프론트엔드 표,
       docs/3-개발/3-2 폴더 구조와 코딩 규칙.md 의 frontend/ 구조
[할 일]
- frontend/ 폴더에 Vite + React + TypeScript 프로젝트 생성
- ESLint, Prettier 설정
- 3-2 문서의 src 폴더 구조대로 빈 폴더/파일 만들기 (내용은 최소한)
[완료 조건]
- cd frontend && npm run dev 로 화면이 뜬다
- npm run build 에러 없음
[끝나면] 바뀐 파일 목록, 내가 브라우저에서 확인하는 방법을 알려 주고 커밋까지 해 줘.
```

### ③ 확인
- Claude가 알려 준 대로 `npm run dev` → 브라우저에서 `http://localhost:5173` 열기
- 화면이 뜨면 성공 → [[3-6 스프린트 계획]]의 T1-1 체크 ✅ → `/clear`

---

## 8. 매일 작업 루틴 (체크리스트)

```
□ 1. IntelliJ로 portfolio 프로젝트 열기 → Alt+F12 터미널에서 claude
□ 2. 3-6 스프린트에서 다음 작업 ID 확인
□ 3. 프롬프트 틀([작업]/[참고]/[완료 조건]/[끝나면])로 요청
□ 4. 승인 질문은 내용 읽고 Yes (모르는 명령이면 "이 명령은 뭐야?"라고 물어보기)
□ 5. 직접 확인: 프론트 → 브라우저 / 백엔드 → Swagger 또는 테스트
□ 6. 커밋 (Claude에게 "커밋해 줘" 또는 GitHub Desktop)
□ 7. /clear → 다음 작업 (하루 2~3개)
□ 8. 끝날 때 GitHub Desktop에서 Push
```

---

## 9. 요청 잘 하는 법

| ❌ 이렇게 말고 | ✅ 이렇게 |
|---|---|
| "메인 페이지 만들어 줘" | "T3-2 Hero 리빌만. 이름이 글자 단위로 올라오게, reduced-motion이면 페이드만" |
| "버그 고쳐 줘" | "npm run build 하면 아래 오류가 나. 원인부터 설명하고 고쳐 줘: (오류 붙여넣기)" |
| "알아서 예쁘게" | "docs/2-화면설계/svg-v2/03-works-b.svg 를 보고 왼쪽 패널 간격만 시안처럼 맞춰 줘" |
| 한 번에 여러 작업 | 작업 1개씩 |

**모를 때 쓰는 말**
- "코드 바꾸기 전에 어떻게 할지 계획만 먼저 보여 줘" (또는 Shift+Tab으로 계획 모드)
- "방금 바꾼 내용을 초보자 기준으로 설명해 줘" → 면접 대비 공부도 됨
- "이 파일에서 내가 꼭 이해해야 할 부분 3개만 짚어 줘"

---

## 10. 되돌리기 · 문제 해결

| 상황 | 해결 |
|---|---|
| Claude가 이상하게 고쳤다 (커밋 전) | GitHub Desktop → Changes에서 파일 우클릭 → **Discard changes** |
| 이미 커밋했다 | GitHub Desktop → History에서 커밋 우클릭 → **Revert changes in commit** |
| 대화가 길어지고 엉뚱해진다 | 커밋 → `/clear` → 요청을 더 작게 나눠서 다시 |
| 사용량 한도에 걸렸다 | 리셋까지 대기 (API 크레딧 구매 안내는 거절). 그동안 문서 확인·직접 테스트 |
| 무엇을 해야 할지 모르겠다 | Claude Code에 "docs/3-개발/3-6 스프린트 계획.md 보고 다음 작업이 뭔지, 뭘 준비해야 하는지 알려 줘" |
| 설치/실행 오류 | `claude doctor` 결과를 claude.ai 채팅에 붙여 넣고 질문 |

---

## 11. 다른 방법 (참고)
- **Claude 데스크톱 앱**에서도 터미널 없이 Claude Code를 쓸 수 있어요. 터미널이 너무 어렵게 느껴지면 대안으로 사용
- **JetBrains(IntelliJ)용 Claude Code 플러그인**도 있어요. 익숙해진 뒤 고려

## 12. 다음 단계
1. S0 설치 끝내기 (Node.js, Git, JDK 25, Claude Code, 로그인) ✅
2. 저장소 만들고 7번의 ① → ② 따라 하기
3. 막히면 claude.ai 채팅에서 "Claude Code에서 ○○가 안 돼" + 오류 메시지로 질문
