import { describe, expect, it } from 'vitest';
import {
  EMPTY_FORM,
  firstError,
  isDirty,
  toFieldName,
  toRequest,
  validate,
  type ProjectForm,
} from './projectForm';

const valid: ProjectForm = { ...EMPTY_FORM, slug: 'my-project', title: '내 프로젝트' };

describe('프로젝트 폼 → 요청 본문', () => {
  it('앞뒤 공백을 정리하고, 빈 주소는 null, 빈 태그는 뺀다', () => {
    const body = toRequest({
      ...valid,
      title: '  제목 ',
      stack: [' React ', '  '],
      githubUrl: '  ',
      demoUrl: ' https://a.dev ',
    });
    expect(body.title).toBe('제목');
    expect(body.stack).toEqual(['React']);
    expect(body.githubUrl).toBeNull();
    expect(body.demoUrl).toBe('https://a.dev');
    expect(body.coverUrl).toBeNull();
  });

  it('공백만 다르면 바뀐 것으로 보지 않는다', () => {
    expect(isDirty({ ...valid, title: '내 프로젝트 ' }, valid)).toBe(false);
    expect(isDirty({ ...valid, summary: '요약' }, valid)).toBe(true);
  });
});

describe('프로젝트 폼 검사 (서버 규칙과 같게)', () => {
  it('slug·제목은 필수', () => {
    const errors = validate(EMPTY_FORM);
    expect(errors.slug).toBe('slug를 입력해 주세요.');
    expect(errors.title).toBe('제목을 입력해 주세요.');
    expect(validate(valid)).toEqual({});
  });

  it('slug는 소문자·숫자를 하이픈 하나로 이은 모양만', () => {
    for (const slug of ['My-Project', 'my--project', '-my', 'my-', 'my_project', '한글']) {
      expect(validate({ ...valid, slug }).slug, slug).toMatch(/영문 소문자/);
    }
    expect(validate({ ...valid, slug: 'a1-b2-c3' }).slug).toBeUndefined();
    expect(validate({ ...valid, slug: 'a'.repeat(101) }).slug).toMatch(/100자/);
  });

  it('길이 경계값 — 요약 300자는 되고 301자는 안 됨', () => {
    expect(validate({ ...valid, summary: 'a'.repeat(300) }).summary).toBeUndefined();
    expect(validate({ ...valid, summary: 'a'.repeat(301) }).summary).toMatch(/300자/);
    expect(validate({ ...valid, problem: 'a'.repeat(20_001) }).problem).toMatch(/20,000자/);
  });

  it('기술 태그 20개까지, 각 50자까지', () => {
    const tags = (n: number) => Array.from({ length: n }, (_, i) => `t${i}`);
    expect(validate({ ...valid, stack: tags(20) }).stack).toBeUndefined();
    expect(validate({ ...valid, stack: tags(21) }).stack).toMatch(/20개/);
    expect(validate({ ...valid, stack: ['a'.repeat(51)] }).stack).toMatch(/50자/);
  });

  it('주소는 http(s)://로 시작 (비우면 통과)', () => {
    expect(validate({ ...valid, githubUrl: 'github.com/a' }).githubUrl).toMatch(/http/);
    expect(validate({ ...valid, demoUrl: 'javascript:alert(1)' }).demoUrl).toMatch(/http/);
    expect(validate({ ...valid, githubUrl: 'https://github.com/a', demoUrl: '' })).toEqual({});
  });

  it('갤러리: 장마다 설명 필수(공백만은 안 됨)·200자, 10장까지', () => {
    const img = (alt: string) => ({ url: 'https://x.dev/a.png', alt });
    expect(validate({ ...valid, images: [img('메인'), img('  ')] }).images).toBe(
      '2번 이미지의 설명(대체 텍스트)을 입력해 주세요.',
    );
    expect(validate({ ...valid, images: [img('a'.repeat(201))] }).images).toMatch(/200자/);
    expect(
      validate({ ...valid, images: Array.from({ length: 11 }, () => img('a')) }).images,
    ).toMatch(/10장/);
    expect(validate({ ...valid, images: [img(' 메인 ')] })).toEqual({});
    expect(
      toRequest({ ...valid, images: [img(' 메인 ')], coverUrl: 'https://x.dev/c.png' }),
    ).toMatchObject({
      images: [{ alt: '메인' }],
      coverUrl: 'https://x.dev/c.png',
    });
  });

  it('첫 오류 칸은 화면 순서대로, 서버 칸 이름은 폼 칸으로', () => {
    expect(firstError({ demoUrl: 'x', title: 'y' })).toBe('title');
    expect(firstError({ githubUrl: 'x', images: 'y' })).toBe('images');
    expect(firstError({ images: 'y', results: 'z' })).toBe('results');
    expect(firstError({})).toBeNull();
    expect(toFieldName('stack[1]')).toBe('stack');
    expect(toFieldName('images[0].alt')).toBe('images');
    expect(toFieldName('slug')).toBe('slug');
    expect(toFieldName('published')).toBeNull();
  });
});
