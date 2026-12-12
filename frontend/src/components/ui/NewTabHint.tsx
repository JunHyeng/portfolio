/**
 * 새 창으로 열리는 링크(target="_blank") 안에 넣는 숨은 안내 (Q-12).
 * 링크 이름이 "GitHub (새 창)"처럼 읽힌다. 보이는 글자로 시작하므로 음성 명령에도 그대로 눌림.
 */
export default function NewTabHint() {
  return <span className="sr-only"> (새 창)</span>;
}
