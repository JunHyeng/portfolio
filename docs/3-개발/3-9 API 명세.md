---
title: API 명세
tags: [개발, API, 백엔드]
---

# 3-9 API 명세

- Base URL: 운영 `https://<render-앱>.onrender.com` / 개발 `http://localhost:8080`
- 형식: JSON, 날짜는 ISO-8601
- 관리자 API는 헤더 `Authorization: Bearer <JWT>` 필요
- 실제 동작하는 문서는 Swagger UI: `/swagger-ui.html` (운영에서는 관리자만 접근 — 지금은 dev에서만 켜짐, 운영 공개 방식은 T11-1에서 결정)

## 공통 응답
**성공**: 데이터 그대로 반환 (목록은 배열)

**실패**
```json
{ "code": "PROJECT_NOT_FOUND", "message": "프로젝트를 찾을 수 없습니다.", "status": 404 }
```
| 상태 | 의미 |
|---|---|
| 400 | 입력값 오류 (`errors` 배열에 필드별 메시지) |
| 401 | 로그인 필요 / 토큰 만료 |
| 404 | 대상 없음 |
| 409 | 중복 (slug 등) |
| 429 | 로그인 시도 초과 |

공통 오류 코드 (`global/error/ErrorCode`, T8-2) — 도메인 코드(`PROJECT_NOT_FOUND` 등)는 기능을 만들 때 추가
| code | 상태 | 언제 |
|---|---|---|
| `INVALID_INPUT` | 400 | 본문·쿼리 값 검증 실패(`errors: [{ field, message }]`), 값 형식 틀림, 필수 값 빠짐 |
| `INVALID_JSON` | 400 | 본문이 JSON이 아니거나 깨짐 |
| `UNAUTHORIZED` | 401 | 로그인 필요 (보안 필터에서도 같은 JSON) |
| `NOT_FOUND` | 404 | 없는 주소 |
| `METHOD_NOT_ALLOWED` | 405 | 요청 방식(GET·POST 등)이 다름 |
| `INTERNAL_ERROR` | 500 | 예상 못 한 오류 — 응답엔 일반 문구만, 원인은 서버 로그 |

프로젝트 오류 코드 (T9-2)
| code | 상태 | 언제 |
|---|---|---|
| `PROJECT_NOT_FOUND` | 404 | 상세·수정·공개 토글·삭제할 id가 없음 |
| `SLUG_DUPLICATED` | 409 | 생성·수정하려는 slug를 다른 프로젝트가 씀 (메시지에 slug 포함, 수정 땐 자기 자신 제외) |
| `PROFILE_NOT_FOUND` | 404 | 프로필 행이 없음 (V1이 넣으므로 정상이면 안 생김 — DB 초기화 확인) (T10-1) |
| `CAREER_NOT_FOUND` · `CERTIFICATE_NOT_FOUND` | 404 | 수정·삭제할 경력 / 자격증·학력 id가 없음 (T10-2) |
| `SKILL_NOT_FOUND` · `LINK_NOT_FOUND` | 404 | 수정·삭제할 기술 / 링크 id가 없음 (T10-3) |
| `INVALID_TRACK` | 400 | 방문 기록의 값이 형식에 안 맞음 — 저장하지 않음 (S-A) |
| `TRACK_TOO_LARGE` | 413 | 방문 기록 본문이 2KB 넘음 (TA-2) |
| `TRACK_TOO_MANY` | 429 | 방문 기록 속도 제한 넘음 (S-A) |
| `INVALID_RANGE` | 400 | 통계 기간이 틀림(from > to, 366일 넘음, 날짜 형식) (S-A) |

## 공개 API (인증 없음)
| 메서드 | 경로 | 설명 |
|---|---|---|
| GET | `/api/public/content` | 사이트 전체 공개 데이터 1번에 반환 (Vercel 빌드용) |
| GET | `/api/health` | 서버 상태 (관리자 화면이 서버 깨우기용으로 호출) |
| POST | `/api/public/track` | 방문 기록 1건 (사용자 화면이 sendBeacon으로 보냄, 2026-12-13 추가 — 아래 "방문 통계") |

`GET /api/public/content` (T10-4 ✅) — 로그인 없이 200, 모양은 3-5 "공개 데이터 형태" = 프론트 `SiteContent`
- 공개 프로젝트만 순서대로, `order`는 1부터 빈칸 없이 / 경력·자격증·기술·링크는 순서대로 전부 / 관리용 값(id·published·sortOrder·시각) 없음 / `generatedAt` UTC ISO 8601
- 프로필 행이 없으면 404 `PROFILE_NOT_FOUND`
- `GET /api/health` (T12-2 ✅) — 로그인 없이 200 `{ "status": "UP" }`, `Cache-Control: no-store`(저장된 응답 때문에 자는 서버가 켜진 것처럼 보이지 않게). DB는 보지 않음

## 인증
| 메서드 | 경로 | 요청 | 응답 |
|---|---|---|---|
| POST | `/api/auth/login` | `{ username, password }` | `{ accessToken, expiresIn }` |
| GET | `/api/auth/me` | – | `{ username }` (토큰 확인용) |

토큰 만료 2시간. 만료되면 다시 로그인 (리프레시 토큰은 MVP 제외).

구현 (T11-1 ✅)
- 관리자 화면은 요청마다 `Authorization: Bearer <accessToken>` 헤더. 토큰이 없거나 위조·만료·다른 키면 모두 같은 JSON 401 `UNAUTHORIZED`
- 로그인 실패: 401 `LOGIN_FAILED` — 아이디·비밀번호 중 무엇이 틀렸는지 알려 주지 않고, 잠기기 전 남은 횟수만 안내
- **5번 연속 실패 → 5분 잠금**: 429 `LOGIN_LOCKED`, 잠긴 동안은 맞는 비밀번호도 429. 성공하면 횟수 0으로. 계정이 1개라 IP별이 아니라 서버 전체로 셈(서버 재시작하면 초기화)
- 빈 칸 400 `INVALID_INPUT`(필드별), 72바이트 넘는 비밀번호는 500이 아니라 401(BCrypt 한계)
- 토큰 내용: `iss=akin-portfolio`, `sub=아이디`, `iat`, `exp` / HS256

## 관리자 API — 프로젝트
| 메서드 | 경로 | 설명 |
|---|---|---|
| GET | `/api/admin/projects` | 목록 (비공개 포함) |
| GET | `/api/admin/projects/{id}` | 상세 |
| POST | `/api/admin/projects` | 생성 |
| PUT | `/api/admin/projects/{id}` | 전체 수정 |
| PATCH | `/api/admin/projects/{id}/visibility` | 공개/비공개 `{ published }` |
| PUT | `/api/admin/projects/order` | 순서 변경 `{ ids: [3,1,2] }` |
| DELETE | `/api/admin/projects/{id}` | 삭제 (이미지 포함) |

### 생성/수정 요청 예시
```json
{
  "slug": "my-portfolio",
  "title": "Akin Portfolio",
  "summary": "Spring Boot 관리자와 GSAP 사용자 화면으로 만든 포트폴리오",
  "period": "2026.12 – 2027.01",
  "team": "개인",
  "role": "기획 · 설계 · 프론트 · 백엔드 · 배포",
  "stack": ["React", "TypeScript", "GSAP", "Spring Boot", "JPA", "PostgreSQL"],
  "coverUrl": "https://res.cloudinary.com/...",
  "images": [{ "url": "https://...", "alt": "메인 화면" }],
  "problem": "...(마크다운)",
  "contributions": "...",
  "troubleshooting": "...",
  "results": "...",
  "githubUrl": "https://github.com/JunHyeng/portfolio",
  "demoUrl": "https://...",
  "published": false
}
```
검증 (`ProjectSaveRequest`, T9-3 ✅ — 생성·수정 공용, 실패 시 400 `INVALID_INPUT` + `errors[{ field, message }]`, 필드 이름 예: `slug`, `stack[1]`, `images[0].alt`)
- `slug` 필수, 100자 이하, 영문 소문자·숫자를 하이픈 하나로 이음 (`^[a-z0-9]+(-[a-z0-9]+)*$`, 앞뒤·연속 하이픈 안 됨), 중복이면 409
- `title` 필수 1~100자 (앞뒤 공백 정리)
- 길이: `summary` 300 · `period` 50 · `team` 100 · `role` 200 · 마크다운 4개 각 20,000자 · 태그 20개(각 1~50자) · 이미지 10장
- URL(`coverUrl`, `githubUrl`, `demoUrl`)은 `http(s)://` 로 시작, 500자 이하. 빈 값이면 `null`로 저장
- 이미지는 `url`(http(s)) · `alt`(대체 텍스트) **둘 다 필수** — 3-10 접근성
- 그 밖의 글자 칸은 빼거나 `null`이면 빈 문자열 `""`로 저장 (DB NOT NULL, 프론트 타입 `string`)
- `published`는 보내도 무시 (공개는 `PATCH .../visibility`)

응답
- 상태: 목록·상세·수정·공개 토글·순서 변경 200 · 생성 **201** + `Location: /api/admin/projects/{id}` · 삭제 **204**(본문 없음) · 주소의 id가 숫자가 아니면 400 `INVALID_INPUT`
- `PATCH .../visibility` 본문 `{ "published": true }` (빠지면 400, field `published`) · `PUT /order` 본문 `{ "ids": [...] }` (비면 400, field `ids`)

동작 규칙 (`ProjectService`, T9-2 ✅)
- 목록 응답은 한 줄 요약 `{ id, slug, title, period, coverUrl, stack, published, sortOrder, updatedAt }` (이미지 목록 없음 — 표의 썸네일·기술 태그용으로 `coverUrl`·`stack`은 T13-1에서 추가). 공개 토글 응답도 같은 모양, 상세·생성·수정 응답은 요청 예시의 값 전부 + `id, published, sortOrder, createdAt, updatedAt`
- 생성: 항상 **비공개**, 순서는 맨 뒤(가장 큰 순서 + 1). 요청의 `published`는 생성 때 쓰지 않음 — 공개는 `PATCH .../visibility`로
- 전체 수정: 태그·이미지는 보낸 목록으로 통째로 교체(빠진 이미지는 삭제). 공개 여부·순서는 바뀌지 않음
- 공개 토글 응답: 한 줄 요약
- 순서 변경: `ids`에 **모든 프로젝트가 빠짐없이 한 번씩** 있어야 함, 아니면 400 `INVALID_INPUT`(아무것도 안 바뀜). 응답은 새 순서의 한 줄 요약 배열
- 삭제: 이미지·태그도 DB에서 삭제, 남은 프로젝트 순서를 1부터 다시 매김 (Cloudinary 파일은 지우지 않음 — 9-2 보류)

## 관리자 API — 나머지 (같은 패턴)
| 리소스 | 경로 | 지원 |
|---|---|---|
| 프로필 | `/api/admin/profile` | GET, PUT (1개뿐) |
| 경력 | `/api/admin/careers` | GET, POST, PUT `/{id}`, DELETE `/{id}`, PUT `/order` |
| 자격증·학력 | `/api/admin/certificates` | 위와 동일 |
| 기술 | `/api/admin/skills` | 위와 동일 |
| 링크 | `/api/admin/links` | 위와 동일 |

### 프로필 (T10-1 ✅)
- `GET /api/admin/profile` → `{ nameKo, nameEn, title, tagline, summary, email, photoUrl, resumeUrl, updatedAt }` (id 없음)
- `PUT /api/admin/profile` 본문은 위에서 `updatedAt`을 뺀 값 → 200 + 같은 모양. 만들기·지우기 없음 (POST는 405)
- 검증: `nameKo`(1~50)·`nameEn`(1~100)·`title`(1~100)·`email`(형식 `이름@도메인.끝`, 255자) 필수 / `tagline` 200자 · `summary` 2,000자 / `photoUrl`·`resumeUrl`은 http(s), 500자, 비우면 `null` / 문구·소개를 비우면 `""`
- 사진·이력서 파일은 업로드 API(T11-2)로 받은 주소를 넣음

### 경력·자격증·기술·링크 공통 (T10-2 ✅ · T10-3 ✅)
- `GET` 목록(순서대로, 상세 조회 주소는 없음 — 목록에서 인라인 편집) · `POST` 생성 **201** + `Location`, 맨 뒤에 · `PUT /{id}` 수정(순서 그대로) · `DELETE /{id}` **204**, 남은 순서 1부터 다시 · `PUT /order` `{ "ids": [...] }` 전체 id를 빠짐없이 한 번씩(아니면 400 "순서 목록에 모든 항목이…")
- 응답 한 줄 = 저장 값 + `id, sortOrder, updatedAt`
- 없는 id: `CAREER_NOT_FOUND` / `CERTIFICATE_NOT_FOUND` / `SKILL_NOT_FOUND` / `LINK_NOT_FOUND` (404)
- 주소 칸은 앞뒤 공백 없이 보내야 함 (`http(s)://` 검사가 공백 정리보다 먼저) — 관리자 폼에서 정리해서 보냄

### 경력 `/api/admin/careers`
- 본문 `{ company, role, period, description }` — `company`(1~100)·`role`(1~100)·`period`(1~50, 예 "2022.08 – 2023.10") 필수, `description` 1,000자(비우면 `""`)

### 자격증·학력 `/api/admin/certificates`
- 본문 `{ name, type, acquiredAt }` — `name`(1~200) 필수, `type`은 `CERTIFICATE`(자격증) / `EDUCATION`(학력)만(대문자, 틀리면 field `type` 400), `acquiredAt` 20자(예 "2022", 비우면 `""`)
- 목록은 두 종류가 섞인 채 순서대로 — 화면에서 종류별로 나눠 보여 줌

### 기술 `/api/admin/skills`
- 본문 `{ name, level }` — `name`(1~50) 필수, `level`은 `WORK`(실무) / `PROJECT`(프로젝트) / `LEARNING`(학습 중)만(대문자, 틀리거나 빠지면 field `level` 400)
- 목록은 세 수준이 섞인 채 순서대로 — 화면에서 수준별로 나눔

### 링크 `/api/admin/links`
- 본문 `{ label, url }` — `label`(1~50) 필수, `url` 필수·`http(s)://`·500자 (`javascript:`·`mailto:`·주소 안 공백은 400)

## 업로드
| 메서드 | 경로 | 설명 |
|---|---|---|
| POST | `/api/admin/uploads/image` | `multipart/form-data` `file` → `{ url }`. jpg/png/webp, 최대 5MB, 서버에서 가로 1600px·webp로 변환 저장 |
| POST | `/api/admin/uploads/resume` | PDF, 최대 5MB → `{ url }` |

구현 (T11-2 ✅)
- 응답 201 `{ url }` (+ `Location`). 이 주소를 프로필 `photoUrl`·`resumeUrl`, 프로젝트 `coverUrl`·`images[].url`에 넣어 저장
- 형식은 확장자·Content-Type이 아니라 **파일 앞부분 바이트(서명)**로 판별. svg·gif는 거부(svg는 스크립트를 담을 수 있음). 저장 이름은 서버가 만든 무작위 값(UUID)
- 오류: 파일 없음·빈 파일·형식 틀림 400 `INVALID_FILE`(안내 문구) / 5MB 초과 413 `FILE_TOO_LARGE` / multipart가 아님 415 `UNSUPPORTED_MEDIA_TYPE` / 저장소 실패 502 `UPLOAD_FAILED`
- 저장소: 운영은 Cloudinary — 이미지는 업로드하면서 Cloudinary가 가로 1600px 이하·webp로 바꿔 저장(`c_limit,w_1600`, 원본 안 남음), PDF는 raw 파일(`portfolio/resumes/…pdf`). dev 기본은 내 PC 임시 폴더에 원본 그대로 두고 `http://localhost:8080/uploads/…` 로 보여 줌(로그인 없이 GET만)

## 사이트 반영
| 메서드 | 경로 | 설명 |
|---|---|---|
| POST | `/api/admin/publish` | Vercel Deploy Hook 호출 → `{ requestedAt }`. 1분 안에 다시 누르면 429 |
| GET | `/api/admin/publish/latest` | 마지막 반영 기록 |

구현 (T11-3 ✅)
- `POST /api/admin/publish` → 200 `{ status: "REQUESTED", requestedAt }` (명세의 `{ requestedAt }`에 `status`를 더함, latest와 같은 모양)
- 1분 제한: **마지막 성공(REQUESTED)** 뒤 1분 안이면 429 `PUBLISH_TOO_SOON`("N초 뒤에 다시") — Vercel은 부르지 않음. 실패한 요청은 세지 않아 바로 다시 누를 수 있음. 기록이 DB에 있어 서버를 다시 켜도 이어짐
- Vercel 호출 실패(주소 오류·네트워크·10초 넘게 응답 없음·Vercel 오류) → 502 `PUBLISH_FAILED`, 기록은 `FAILED`로 남음
- `GET /latest` → 200 `{ status, requestedAt }` (성공·실패 상관없이 가장 최근 1건), 한 번도 없으면 **204**(본문 없음)
- `REQUESTED`는 "Vercel이 빌드 요청을 받음"까지 — 실제 빌드 성공 여부는 Vercel 화면에서 확인
- dev 기본은 Vercel을 부르지 않고 로그만(`app.publish.hook: log`). 운영은 `vercel` + 환경변수 `VERCEL_DEPLOY_HOOK_URL`

## 방문 통계 (2026-12-13 추가 — S-A, TA-2·TA-3 ✅)
기획: [[1-8 관리자 기능 기획]] "방문 통계" · 테이블: [[3-5 데이터 구조]] "방문 기록"

### `POST /api/public/track` — 인증 없음 (TA-2 ✅)
사용자 화면이 페이지를 볼 때마다 `navigator.sendBeacon(url, body)`로 보냄. 화면은 응답을 기다리지도 읽지도 않음
- **본문은 `text/plain`에 JSON 글자** — sendBeacon은 `application/json`이면 미리 확인(preflight)이 필요해 막히므로. 서버는 `text/plain`·`application/json` 둘 다 받음(그 밖은 415). 본문 2KB 넘으면 413 `TRACK_TOO_LARGE`(2KB+1바이트까지만 읽음)
- 처리 순서: 본문 검사(400) → 제외(204) → 속도 제한(429) → 저장(204). JSON 객체가 아니거나 `path`가 글자가 아니면·`entry`가 참/거짓이 아니면·`referrer`/`ref`가 글자가 아니면 400. 모르는 칸은 무시
```json
{ "path": "/projects/akin-portfolio", "referrer": "https://www.google.com/search?q=...", "ref": "toss", "entry": true }
```
| 필드 | 규칙 (틀리면 400 `INVALID_TRACK`, 저장 안 함) |
|---|---|
| `path` | 필수. `?`·`#` 뒤는 떼고, 200자 이하, 사이트 경로 모양만(`/`, `/about`, `/projects`, `/projects/{slug}`, `/contact` — 끝 `/`·대문자 안 됨, slug는 프로젝트 규칙·100자) — `/admin…`은 받지 않음 |
| `referrer` | 선택. 서버가 **도메인만** 뽑아 저장 (`www.` 뗌, 소문자), 같은 사이트(CORS 허용 출처와 같은 호스트)·http(s) 아님·형식 틀림은 NULL |
| `ref` | 선택. 소문자로 바꾼 뒤 `^[a-z0-9-]{1,50}$`만, 아니면 버림(NULL — 오류로 보지 않음) |
| `entry` | 선택(기본 false). 그 탭의 첫 페이지면 true |

- 응답: 저장했든 제외했든 **204** (봇이 제외된 걸 알 수 없게). 서버가 정하는 값: 시각, 기기(UA), `visitor_hash`(IP+UA+그날 salt), `project_slug`(path에서)
- **제외(204, 저장 안 함)**: UA가 봇(bot·crawl·spider·preview·headless·lighthouse·curl·python 등 목록 — `TrackRules`)이거나 비었음 / dev 프로필은 기본으로 저장 안 함(`app.track.enabled`, 시험은 환경변수 `TRACK_ENABLED=true`)
- **속도 제한**: 같은 방문자(해시) 분당 30건, 서버 전체 분당 600건 → 넘으면 429 `TRACK_TOO_MANY`(그 건은 저장 안 함, 막힌 요청은 세지 않음). 메모리에서 "분" 칸마다 셈(로그인 잠금과 같은 방식, 재시작하면 초기화)
- 기기: UA로 `TABLET`(iPad·tablet·"Mobile" 없는 Android 등) → `MOBILE`(mobi·iPhone·Android 등) → 나머지 `DESKTOP`. iPadOS 13+는 Mac처럼 보내 DESKTOP으로 셈
- IP는 `X-Forwarded-For`의 첫 값(Render 프록시 뒤) — 해시 계산에만 쓰고 저장·로그 안 함
- CORS: 허용 출처(Vercel 주소)에서 온 요청만 — 다른 출처(Origin 헤더)는 403. sendBeacon은 응답을 읽지 않으므로 이것만으로 충분

### `GET /api/admin/stats?from=2026-12-01&to=2026-12-30` — 관리자 (TA-3 ✅)
- `from`·`to`: `YYYY-MM-DD`, 둘 다 포함, **한국 시각** 기준(from 0시 ~ to 23:59:59). 둘 다 없으면 **오늘까지 30일**, 하나만 주면 다른 쪽을 30일로 채움(from만 → from부터 30일, to만 → to까지 30일). from > to · 366일 넘음 · 형식 틀림(`2026/12/01`, `2026-12-1` 등)은 400 `INVALID_RANGE`(공통 `INVALID_INPUT`이 아니라 이유가 담긴 메시지)
```json
{
  "from": "2026-12-01", "to": "2026-12-30",
  "totals": { "visits": 120, "views": 412, "visitors": 95 },
  "daily": [ { "date": "2026-12-01", "visits": 3, "views": 11, "visitors": 3 } ],
  "projects": [ { "slug": "akin-portfolio", "title": "Akin Portfolio", "views": 88 } ],
  "referrers": [ { "host": "google.com", "visits": 40 }, { "host": null, "visits": 51 } ],
  "devices": { "DESKTOP": 300, "MOBILE": 100, "TABLET": 12 },
  "pages": [ { "path": "/", "views": 130 } ],
  "refs": [ { "tag": "toss", "visits": 2, "views": 9, "firstViewedAt": "2026-12-11T17:43:08", "lastViewedAt": "2026-12-13T09:02:11", "pages": [ { "path": "/projects/akin-portfolio", "views": 4 } ] } ]
}
```
- `daily`는 기록이 없는 날도 0으로 채워 빠짐없이. `visitors`(순방문자)는 날짜별 서로 다른 해시 수, `totals.visitors`는 그 합(**추정치**)
- `projects`: 지금 있는 프로젝트는 제목을 붙이고, 지운 프로젝트는 `title: null`. 많은 순(같으면 slug 순)
- `referrers`: 방문(entry) 기준 많은 순 10개(같으면 도메인 이름 순, `null`은 뒤), `host: null` = 직접 입력·북마크
- `devices`: 페이지 조회 수 기준, 세 기기 모두 항상 있음(없으면 0)
- `pages`: 경로별 조회 수, 많은 순 10개(같으면 경로 순) — TA-5 "많이 본 페이지"
- `refs`: ref가 붙은 조회만. 방문 많은 순 → 조회 많은 순 → 이름 순, `pages`는 조회 많은 순 → 경로 순(개수 제한 없음 — 사이트 경로 수만큼). `firstViewedAt`·`lastViewedAt`: 기간 안 그 ref의 첫·마지막 조회 시각(한국 시각, 시간대 없는 글자) — TA-5
- 집계는 DB가 `GROUP BY`로 셈(`PageViewStatsRepository`, 쿼리 7번), 행을 하나씩 가져오지 않음

## CORS
- 허용 출처: Vercel 운영 주소, `http://localhost:5173` (개발) — `app.cors.allowed-origins` (dev는 yml, prod는 환경변수 `CORS_ALLOWED_ORIGINS`, 여러 개면 쉼표) ✅ T8-2
- 허용 경로: `/api/**` · 방식 GET·POST·PUT·PATCH·DELETE·OPTIONS · 헤더 `Authorization`, `Content-Type` · 쿠키 안 씀 · 미리 확인 결과 1시간 기억
- 허용하지 않은 출처의 미리 확인 요청은 403
