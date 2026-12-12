import { useMemo } from 'react';
import ReactMarkdown, { type Components } from 'react-markdown';
import { Link } from 'react-router';
import NewTabHint from './NewTabHint';
import { isExternalUrl, isInternalPath, remarkHeadingBase } from './markdownText';
import styles from './Markdown.module.css';

type MarkdownProps = {
  /** 마크다운 원문 (관리자가 입력한 글) */
  source: string;
  /** 글 안 가장 높은 제목이 될 단계 (기본 3 — 섹션 h2 아래). 단계 카드 h3 안이면 4 */
  headingBase?: number;
  className?: string;
};

// 마크다운 → 태그 바꾸기 (필요한 속성만 골라 넘김 — 마크다운 트리 node는 DOM에 안 넘김)
const components: Components = {
  a: ({ href, title, children }) => {
    // 위험한 주소(javascript: 등)는 urlTransform이 빈 값으로 지움 → 링크 말고 글자만
    if (!href) return <span title={title}>{children}</span>;
    if (isExternalUrl(href)) {
      return (
        <a href={href} title={title} target="_blank" rel="noopener noreferrer">
          {children}
          <NewTabHint />
        </a>
      );
    }
    if (href && isInternalPath(href)) {
      return (
        <Link to={href} title={title}>
          {children}
        </Link>
      );
    }
    return (
      <a href={href} title={title}>
        {children}
      </a>
    );
  },
  // 글 안 이미지: 지연 로딩, alt는 글에 적은 그대로 (안 적으면 장식으로 "")
  img: ({ src, alt, title }) => (
    <img src={src} alt={alt ?? ''} title={title} loading="lazy" decoding="async" />
  ),
};

/**
 * 프로젝트 본문(문제·내 역할·트러블슈팅·결과) 마크다운 표시 (T6-3).
 * - 보안: 원본 HTML은 그리지 않음(skipHtml) — 관리자 입력 글의 XSS 방지.
 *   javascript: 같은 위험한 주소는 react-markdown 기본 urlTransform이 지움
 * - 웹표준: 제목은 headingBase부터(h2 아래 h3), 목록은 ul/ol, 외부 링크는 새 창 + rel + "(새 창)" 안내
 */
export default function Markdown({ source, headingBase = 3, className }: MarkdownProps) {
  const remarkPlugins = useMemo(() => [remarkHeadingBase(headingBase)], [headingBase]);
  const classes = [styles.md, className].filter(Boolean).join(' ');

  return (
    <div className={classes}>
      <ReactMarkdown skipHtml remarkPlugins={remarkPlugins} components={components}>
        {source}
      </ReactMarkdown>
    </div>
  );
}
