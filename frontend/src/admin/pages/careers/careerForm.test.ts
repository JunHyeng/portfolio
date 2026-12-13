import { describe, expect, it } from 'vitest';
import { firstEntryError, isEntryDirty } from '../../components/entryForm';
import {
  careerFormConfig,
  composePeriod,
  parsePeriod,
  validateCareer,
  type CareerForm,
} from './careerForm';
import { certificateFormConfig, validateCertificate } from './certificateForm';

const valid: CareerForm = {
  company: '나인원랩스',
  role: '웹퍼블리셔',
  start: '2022.08',
  end: '2023.10',
  current: false,
  description: '',
};

describe('경력 기간 나누기·합치기', () => {
  it('사이트 샘플 모양을 시작·종료로 나눔', () => {
    expect(parsePeriod('2022.08 – 2023.10')).toEqual({
      start: '2022.08',
      end: '2023.10',
      current: false,
    });
    expect(parsePeriod('2024')).toEqual({ start: '2024', end: '', current: false });
    expect(parsePeriod('2025.07 – 현재')).toEqual({ start: '2025.07', end: '', current: true });
    expect(parsePeriod('2025.07 ~ 2026.03').end).toBe('2026.03');
  });

  it('합칠 때는 앞뒤 띄운 en dash, 재직 중이면 "현재"', () => {
    expect(composePeriod(valid)).toBe('2022.08 – 2023.10');
    expect(composePeriod({ ...valid, end: ' ' })).toBe('2022.08');
    expect(composePeriod({ ...valid, current: true })).toBe('2022.08 – 현재');
  });

  it('받은 값 → 폼 → 보낼 값이 그대로', () => {
    const item = {
      id: 1,
      sortOrder: 1,
      updatedAt: '',
      company: '케이와이파트너스',
      role: '결산 PI',
      period: '2025.07 – 2026.03',
      description: '결산 통계',
    };
    const form = careerFormConfig.fromItem(item);
    expect(careerFormConfig.toBody(form)).toEqual({
      company: item.company,
      role: item.role,
      period: item.period,
      description: item.description,
    });
    expect(isEntryDirty(form, { ...form })).toBe(false);
    expect(isEntryDirty(form, { ...form, current: true })).toBe(true);
  });
});

describe('경력 검사 (서버 CareerSaveRequest와 같은 규칙)', () => {
  it('필수: 회사·직무·시작 / 형식', () => {
    expect(validateCareer(valid)).toEqual({});
    const errors = validateCareer({ ...valid, company: ' ', role: '', start: '' });
    expect(Object.keys(errors)).toEqual(['company', 'role', 'start']);
    expect(validateCareer({ ...valid, start: '2022.13' }).start).toMatch(/연도\.월/);
    expect(validateCareer({ ...valid, end: '23.10' }).end).toMatch(/연도\.월/);
    expect(validateCareer({ ...valid, description: 'a'.repeat(1001) }).description).toMatch(
      /1,000자/,
    );
  });

  it('종료가 시작보다 빠르면 오류 — 월 없는 연도는 그 해 전체로 봄', () => {
    expect(validateCareer({ ...valid, end: '2021.12' }).end).toMatch(/빨라요/);
    expect(validateCareer({ ...valid, start: '2024', end: '2024.03' })).toEqual({});
    expect(validateCareer({ ...valid, start: '2024.05', end: '2024' })).toEqual({});
    // 재직 중이면 종료 칸은 보지 않음
    expect(validateCareer({ ...valid, end: '2000', current: true })).toEqual({});
  });

  it('첫 오류 칸·서버 period 오류는 시작 칸으로', () => {
    expect(firstEntryError(careerFormConfig.order, { end: 'x', role: 'y' })).toBe('role');
    expect(careerFormConfig.fromServerField('period')).toBe('start');
    expect(careerFormConfig.fromServerField('sortOrder')).toBeNull();
  });
});

describe('자격증·학력 검사 (서버 CertificateSaveRequest와 같은 규칙)', () => {
  const form = { name: '정보처리기사', type: 'CERTIFICATE' as const, acquiredAt: '' };

  it('이름 필수·200자, 취득 시기 20자(비워도 됨)', () => {
    expect(validateCertificate(form)).toEqual({});
    expect(validateCertificate({ ...form, name: ' ' }).name).toMatch(/입력/);
    expect(validateCertificate({ ...form, name: 'a'.repeat(201) }).name).toMatch(/200자/);
    expect(validateCertificate({ ...form, acquiredAt: '1'.repeat(21) }).acquiredAt).toMatch(/20자/);
  });

  it('보낼 값은 공백 정리', () => {
    expect(
      certificateFormConfig.toBody({ name: ' 학사 ', type: 'EDUCATION', acquiredAt: ' 2022 ' }),
    ).toEqual({ name: '학사', type: 'EDUCATION', acquiredAt: '2022' });
  });
});
