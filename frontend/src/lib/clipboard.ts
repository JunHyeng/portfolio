/** 클립보드에 글자를 쓰는 최소 기능 (테스트에서 가짜로 바꿔 끼우려고 분리) */
export type ClipboardWriter = {
  writeText: (text: string) => Promise<void>;
};

/**
 * 글자를 클립보드에 복사한다. 성공하면 true.
 * 클립보드 API가 없거나(오래된 브라우저, http 접속) 거부되면 false → 화면에서 "직접 복사" 안내.
 */
export async function copyText(
  text: string,
  clipboard: ClipboardWriter | undefined = globalThis.navigator?.clipboard,
): Promise<boolean> {
  if (!clipboard) return false;
  try {
    await clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

/** 링크를 화면용으로 짧게: https://github.com/JunHyeng/ → github.com/JunHyeng */
export function displayUrl(url: string): string {
  return url
    .replace(/^https?:\/\//, '')
    .replace(/^www\./, '')
    .replace(/\/+$/, '');
}
