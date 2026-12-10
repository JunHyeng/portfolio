import { describe, expect, it, vi } from 'vitest';
import { copyText, displayUrl } from './clipboard';

describe('copyText', () => {
  it('클립보드에 쓰고 true를 돌려준다', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    await expect(copyText('a@b.com', { writeText })).resolves.toBe(true);
    expect(writeText).toHaveBeenCalledWith('a@b.com');
  });

  it('브라우저가 거부하면 false', async () => {
    const writeText = vi.fn().mockRejectedValue(new Error('denied'));
    await expect(copyText('a@b.com', { writeText })).resolves.toBe(false);
  });

  it('클립보드 API가 없으면 false', async () => {
    await expect(copyText('a@b.com', undefined)).resolves.toBe(false);
  });
});

describe('displayUrl', () => {
  it('프로토콜·www·끝 슬래시를 뗀다', () => {
    expect(displayUrl('https://github.com/JunHyeng')).toBe('github.com/JunHyeng');
    expect(displayUrl('http://www.example.com/path/')).toBe('example.com/path');
  });
});
