import { describe, expect, it } from 'vitest';
import { checkImageFile, MAX_UPLOAD_BYTES } from './uploads';

const file = (name: string, type: string, size: number) =>
  new File([new Uint8Array(size)], name, { type });

describe('이미지 파일 거르기 (올리기 전)', () => {
  it('JPG·PNG·WEBP, 5MB 이하는 통과', () => {
    expect(checkImageFile(file('a.jpg', 'image/jpeg', 10))).toBeNull();
    expect(checkImageFile(file('a.png', 'image/png', MAX_UPLOAD_BYTES))).toBeNull();
    expect(checkImageFile(file('a.webp', 'image/webp', 10))).toBeNull();
  });

  it('SVG·GIF·PDF는 형식 안내', () => {
    for (const [name, type] of [
      ['a.svg', 'image/svg+xml'],
      ['a.gif', 'image/gif'],
      ['a.pdf', 'application/pdf'],
    ]) {
      expect(checkImageFile(file(name, type, 10))).toMatch(/JPG·PNG·WEBP만/);
    }
  });

  it('5MB 넘으면 크기 안내, 빈 파일도 막음', () => {
    expect(checkImageFile(file('big.png', 'image/png', MAX_UPLOAD_BYTES + 1))).toMatch(
      /5\.0MB예요\. 5MB 이하만/,
    );
    expect(checkImageFile(file('empty.png', 'image/png', 0))).toMatch(/빈 파일/);
  });
});
