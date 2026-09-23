import React from 'react';
import 'katex/dist/katex.min.css';
import { InlineMath, BlockMath } from 'react-katex';

interface MathRendererProps {
  content: string;
  className?: string;
}

/**
 * Raw LaTeX fallback detection.
 *
 * IMPORTANT:
 * This is only for legacy/un-delimited content.
 * The preferred representation is always:
 *
 *   $H_2O$
 *   $SO_4^{2-}$
 *   $x^2$
 *   $10^{-3}$
 */
const RAW_LATEX_TOKEN =
  /(?<![\w])(?:[A-Za-z0-9]+(?:[_^](?:\{[^{}]*\}|[A-Za-z0-9+\-]+))+)(?![\w])/g;

/**
 * Splits a plain-text segment and renders only clear raw-LaTeX
 * tokens such as:
 *
 *   x^2
 *   x_1
 *   H_2O
 *   SO_4^{2-}
 *   10^{-3}
 */
function splitRawLatex(text: string): React.ReactNode[] {
  const result: React.ReactNode[] = [];

  let lastIndex = 0;
  let match: RegExpExecArray | null;

  RAW_LATEX_TOKEN.lastIndex = 0;

  while ((match = RAW_LATEX_TOKEN.exec(text)) !== null) {
    const start = match.index;
    const end = start + match[0].length;

    // Plain text before math token
    if (start > lastIndex) {
      result.push(
        <span key={`text-${lastIndex}`}>
          {text.slice(lastIndex, start)}
        </span>
      );
    }

    const mathExpr = match[0];

    result.push(
      <InlineMath
        key={`math-${start}`}
        math={mathExpr}
      />
    );

    lastIndex = end;
  }

  // Remaining plain text
  if (lastIndex < text.length) {
    result.push(
      <span key={`text-${lastIndex}`}>
        {text.slice(lastIndex)}
      </span>
    );
  }

  return result.length > 0
    ? result
    : [<span key="plain">{text}</span>];
}

export function MathRenderer({
  content,
  className = '',
}: MathRendererProps) {
  if (!content) return null;

  /**
   * Explicit math delimiters are ALWAYS handled first.
   *
   * Supported:
   *   $x^2$
   *   $$x^2 + y^2$$
   */
  const delimiterRegex = /(\$\$[\s\S]*?\$\$|\$[\s\S]*?\$)/g;

  const segments = content.split(delimiterRegex);

  return (
    <span
      className={`math-renderer whitespace-pre-wrap leading-relaxed ${className}`}
    >
      {segments.map((segment, index) => {
        // Block math
        if (
          segment.startsWith('$$') &&
          segment.endsWith('$$')
        ) {
          const math = segment.slice(2, -2);

          return (
            <BlockMath
              key={`block-${index}`}
              math={math}
            />
          );
        }

        // Inline math
        if (
          segment.startsWith('$') &&
          segment.endsWith('$')
        ) {
          const math = segment.slice(1, -1);

          return (
            <InlineMath
              key={`inline-${index}`}
              math={math}
            />
          );
        }

        // Legacy/raw LaTeX fallback
        return (
          <React.Fragment key={`text-${index}`}>
            {splitRawLatex(segment)}
          </React.Fragment>
        );
      })}
    </span>
  );
}