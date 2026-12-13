import { describe, expect, it } from 'vitest';
import type { Skill } from '../../api/skills';
import { validateLink, linkFormConfig } from '../links/linkForm';
import { findDuplicate, levelOfTab, skillFormConfig, validateSkill } from './skillForm';

const skill = (id: number, name: string, level: Skill['level']): Skill => ({
  id,
  name,
  level,
  sortOrder: id,
  updatedAt: '',
});

const skills = [skill(1, 'Java', 'WORK'), skill(2, 'React', 'PROJECT')];

describe('기술 검사 (서버 SkillSaveRequest와 같은 규칙)', () => {
  it('이름 필수·50자, 수준은 셋 중 하나', () => {
    expect(validateSkill({ name: 'Vite', level: 'PROJECT' })).toEqual({});
    expect(validateSkill({ name: ' ', level: 'WORK' }).name).toMatch(/입력/);
    expect(validateSkill({ name: 'a'.repeat(51), level: 'WORK' }).name).toMatch(/50자/);
    expect(validateSkill({ name: 'Go', level: 'EXPERT' as Skill['level'] }).level).toMatch(/골라/);
  });

  it('같은 기술은 대소문자·공백 무시하고 막음 — 고치는 자기 자신은 빼고', () => {
    expect(findDuplicate(' java ', skills, null)?.id).toBe(1);
    expect(findDuplicate('Java', skills, 1)).toBeUndefined();
    const config = skillFormConfig('LEARNING', skills);
    expect(config.validate({ name: 'react', level: 'LEARNING' }, null).name).toMatch(
      /이미 프로젝트에/,
    );
    expect(config.validate({ name: 'React', level: 'WORK' }, 2)).toEqual({});
  });

  it('새 기술의 수준은 보고 있는 탭, 보낼 값은 공백 정리', () => {
    const config = skillFormConfig(levelOfTab('learning'), skills);
    expect(config.empty).toEqual({ name: '', level: 'LEARNING' });
    expect(config.toBody({ name: ' Redis ', level: 'LEARNING' })).toEqual({
      name: 'Redis',
      level: 'LEARNING',
    });
  });
});

describe('링크 검사 (서버 LinkSaveRequest와 같은 규칙)', () => {
  const valid = { label: 'GitHub', url: 'https://github.com/JunHyeng' };

  it('이름·주소 필수, 글자 수', () => {
    expect(validateLink(valid)).toEqual({});
    expect(Object.keys(validateLink({ label: '', url: '' }))).toEqual(['label', 'url']);
    expect(validateLink({ ...valid, label: 'a'.repeat(51) }).label).toMatch(/50자/);
    expect(validateLink({ ...valid, url: `https://${'a'.repeat(500)}` }).url).toMatch(/500자/);
  });

  it('http(s)만 — javascript:·주소 안 공백·이메일은 안내', () => {
    expect(validateLink({ ...valid, url: 'javascript:alert(1)' }).url).toMatch(/https:\/\//);
    expect(validateLink({ ...valid, url: 'https://a b.com' }).url).toMatch(/띄어쓰기/);
    expect(validateLink({ ...valid, url: 'mailto:me@a.com' }).url).toMatch(/프로필/);
    expect(validateLink({ ...valid, url: 'me@a.com' }).url).toMatch(/프로필/);
  });

  it('보낼 값은 앞뒤 공백 정리 (서버는 공백 있는 주소를 거절)', () => {
    expect(linkFormConfig.toBody({ label: ' Blog ', url: ' https://velog.io/@a ' })).toEqual({
      label: 'Blog',
      url: 'https://velog.io/@a',
    });
  });
});
