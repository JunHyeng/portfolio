-- dev 프로필 전용 샘플 데이터 (application-dev.yml 의 spring.flyway.locations 에만 이 폴더가 있다 → 운영 DB에는 안 들어감)
-- R__ = Flyway 반복 실행 파일: 모든 V 파일 다음에 실행되고, 이 파일 내용이 바뀌면 다시 실행된다.
-- 다시 실행돼도 데이터가 두 번 쌓이지 않게 먼저 비운다. (dev는 메모리 H2라 서버를 켤 때마다 새로 만들어진다)
-- 내용은 프론트 frontend/src/content/content.sample.json 과 같게 맞춘다. 프로필은 V1이 넣은 기본 행을 그대로 쓴다.
-- 순서 값: Entity의 sort_order는 1부터(화면의 order와 같게), project_stack.sort_order는 @OrderColumn 규칙대로 0부터

DELETE FROM project_stack;
DELETE FROM project_image;
DELETE FROM project;
DELETE FROM career;
DELETE FROM certificate;
DELETE FROM skill;
DELETE FROM link;

-- 경력 (최근 순)
INSERT INTO career (company, role, period, description, sort_order, created_at, updated_at) VALUES
    ('케이와이파트너스', '결산 PI', '2025.07 – 2026.03', '엔터테인먼트 의상 자산 데이터 엑셀 전산화 · 결산 통계', 1, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
    ('KDT Java 웹 개발자 과정', '교육 수료', '2024', 'Spring · Docker · 퍼블릭 클라우드, 팀 프로젝트', 2, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
    ('나인원랩스', '웹퍼블리셔', '2022.08 – 2023.10', 'HTML/CSS/JS · 반응형 구축 · 유지보수', 3, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
    ('위드컴', 'IT 장비 유지보수', '2017.06 – 2018.02', '은행 IT 장비 유지보수', 4, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
    ('아이에스에프넷코리아', 'Network OP', '2017.05 – 2017.06', '네트워크 운영', 5, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP);

-- 자격증 + 학력
INSERT INTO certificate (name, type, acquired_at, sort_order, created_at, updated_at) VALUES
    ('대진대학교 컴퓨터공학과 학사 졸업', 'EDUCATION', '2022', 1, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
    ('정보처리기사 (필기 합격)', 'CERTIFICATE', '', 2, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
    ('네트워크관리사 2급', 'CERTIFICATE', '', 3, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
    ('인터넷보안전문가 2급', 'CERTIFICATE', '', 4, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
    ('전자기기기능사', 'CERTIFICATE', '', 5, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP);

-- 기술 스택
INSERT INTO skill (name, level, sort_order, created_at, updated_at) VALUES
    ('HTML', 'WORK', 1, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
    ('CSS', 'WORK', 2, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
    ('JavaScript', 'WORK', 3, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
    ('Excel', 'WORK', 4, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
    ('Java', 'PROJECT', 5, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
    ('Spring Boot', 'PROJECT', 6, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
    ('JPA', 'PROJECT', 7, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
    ('MySQL', 'PROJECT', 8, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
    ('Git', 'PROJECT', 9, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
    ('React', 'LEARNING', 10, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
    ('TypeScript', 'LEARNING', 11, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
    ('PostgreSQL', 'LEARNING', 12, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
    ('Docker', 'LEARNING', 13, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP);

-- 외부 링크
INSERT INTO link (label, url, sort_order, created_at, updated_at) VALUES
    ('GitHub', 'https://github.com/JunHyeng', 1, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP);

-- 프로젝트 (공개 7개 + 관리자 화면 확인용 비공개 1개). 이미지는 업로드(T11-2) 전이라 없음
INSERT INTO project (slug, title, summary, period, team, role, cover_url, problem, contributions, troubleshooting, results,
                     github_url, demo_url, published, sort_order, created_at, updated_at) VALUES
    ('akin-portfolio', 'Akin Portfolio', 'Spring Boot 관리자와 GSAP 사용자 화면으로 만든 포트폴리오 (샘플 데이터)',
     '2026.12 – 2027.01', '개인', '기획 · 설계 · 프론트 · 백엔드 · 배포', NULL,
     '샘플 문단입니다. 무엇이 불편했고, 왜 이 프로젝트를 만들었는지 2~3문장으로 적습니다.',
     '- 내가 맡은 기능 1 — 구체적으로
- 내가 맡은 기능 2 — 사용한 기술과 이유
- 내가 맡은 기능 3',
     '### 문제
어떤 오류가 났나

### 원인
왜 생겼나

### 해결
어떻게 고쳤나

### 배운 점
다음엔 어떻게',
     '샘플 문단입니다. 결과와 수치를 적습니다.',
     'https://github.com/JunHyeng/portfolio', NULL, TRUE, 1, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
    ('second-project', 'Second Project', '프로젝트를 한 문장으로 요약하는 자리입니다. (샘플 데이터)',
     '2027.02 – 2027.03', '개인', '백엔드', NULL, '샘플 문단입니다.', '- 샘플 항목 1
- 샘플 항목 2', '### 문제
샘플

### 원인
샘플

### 해결
샘플

### 배운 점
샘플', '샘플 문단입니다.', NULL, NULL, TRUE, 2, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
    ('third-project', 'Third Project', '세 번째 샘플 프로젝트 요약입니다. (샘플 데이터)',
     '2027.04 – 2027.05', '개인', '백엔드', NULL, '샘플 문단입니다.', '- 샘플 항목 1
- 샘플 항목 2', '### 문제
샘플

### 원인
샘플

### 해결
샘플

### 배운 점
샘플', '샘플 문단입니다.', NULL, NULL, TRUE, 3, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
    ('fourth-project', 'Fourth Project',
     '네 번째 샘플 프로젝트 요약입니다. 설명이 두 줄을 넘을 때 줄임표가 잘 나오는지 확인하려고 일부러 조금 길게 씁니다. (샘플 데이터)',
     '2027.05 – 2027.06', '개인', '백엔드', NULL, '샘플 문단입니다.', '- 샘플 항목 1
- 샘플 항목 2', '### 문제
샘플

### 원인
샘플

### 해결
샘플

### 배운 점
샘플', '샘플 문단입니다.', NULL, NULL, TRUE, 4, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
    ('fifth-project', 'Fifth Project', '다섯 번째 샘플 프로젝트 요약입니다. (샘플 데이터)',
     '2027.06 – 2027.07', '개인', '백엔드', NULL, '샘플 문단입니다.', '- 샘플 항목 1
- 샘플 항목 2', '### 문제
샘플

### 원인
샘플

### 해결
샘플

### 배운 점
샘플', '샘플 문단입니다.', NULL, NULL, TRUE, 5, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
    ('sixth-project', 'Sixth Project With Long Title', '제목이 길 때 패널·카드가 어떻게 보이는지 확인하는 샘플입니다. (샘플 데이터)',
     '2027.07 – 2027.08', '개인', '백엔드', NULL, '샘플 문단입니다.', '- 샘플 항목 1
- 샘플 항목 2', '### 문제
샘플

### 원인
샘플

### 해결
샘플

### 배운 점
샘플', '샘플 문단입니다.', NULL, NULL, TRUE, 6, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
    ('seventh-project', 'Seventh Project', '일곱 번째 샘플 프로젝트 요약입니다. (샘플 데이터)',
     '2027.08 – 2027.09', '개인', '백엔드', NULL, '샘플 문단입니다.', '- 샘플 항목 1
- 샘플 항목 2', '### 문제
샘플

### 원인
샘플

### 해결
샘플

### 배운 점
샘플', '샘플 문단입니다.', NULL, NULL, TRUE, 7, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
    ('draft-project', 'Draft Project', '비공개 샘플 — 관리자 목록에만 보이고 사이트(공개 데이터)에는 안 나와야 합니다. (샘플 데이터)',
     '2027.10 – 2027.11', '개인', '백엔드', NULL, '샘플 문단입니다.', '- 샘플 항목 1', '### 문제
샘플', '샘플 문단입니다.', NULL, NULL, FALSE, 8, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP);

-- 프로젝트 기술 태그 (slug로 프로젝트 id를 찾아 넣는다)
INSERT INTO project_stack (project_id, sort_order, name)
SELECT p.id, v.ord, v.name FROM project p,
    (VALUES (0, 'React'), (1, 'TypeScript'), (2, 'GSAP'), (3, 'Spring Boot'), (4, 'JPA'), (5, 'PostgreSQL')) AS v (ord, name)
WHERE p.slug = 'akin-portfolio';

INSERT INTO project_stack (project_id, sort_order, name)
SELECT p.id, v.ord, v.name FROM project p,
    (VALUES (0, 'Java'), (1, 'Spring Boot'), (2, 'JPA'), (3, 'MySQL')) AS v (ord, name)
WHERE p.slug = 'second-project';

INSERT INTO project_stack (project_id, sort_order, name)
SELECT p.id, v.ord, v.name FROM project p,
    (VALUES (0, 'Spring Boot'), (1, 'Redis'), (2, 'Docker')) AS v (ord, name)
WHERE p.slug = 'third-project';

INSERT INTO project_stack (project_id, sort_order, name)
SELECT p.id, v.ord, v.name FROM project p,
    (VALUES (0, 'React'), (1, 'TypeScript'), (2, 'Vite')) AS v (ord, name)
WHERE p.slug = 'fourth-project';

INSERT INTO project_stack (project_id, sort_order, name)
SELECT p.id, v.ord, v.name FROM project p,
    (VALUES (0, 'Java'), (1, 'JPA'), (2, 'PostgreSQL')) AS v (ord, name)
WHERE p.slug = 'fifth-project';

INSERT INTO project_stack (project_id, sort_order, name)
SELECT p.id, v.ord, v.name FROM project p,
    (VALUES (0, 'Spring Security'), (1, 'JWT'), (2, 'Render')) AS v (ord, name)
WHERE p.slug = 'sixth-project';

INSERT INTO project_stack (project_id, sort_order, name)
SELECT p.id, v.ord, v.name FROM project p,
    (VALUES (0, 'GSAP'), (1, 'Lenis'), (2, 'CSS')) AS v (ord, name)
WHERE p.slug = 'seventh-project';

INSERT INTO project_stack (project_id, sort_order, name)
SELECT p.id, v.ord, v.name FROM project p,
    (VALUES (0, 'Java'), (1, 'Spring Boot')) AS v (ord, name)
WHERE p.slug = 'draft-project';
