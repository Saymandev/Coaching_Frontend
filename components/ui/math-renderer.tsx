import React from 'react';
import 'katex/dist/katex.min.css';
import { InlineMath, BlockMath } from 'react-katex';

interface MathRendererProps {
  content: string;
  className?: string;
}

// Raw LaTeX command patterns that indicate math content without delimiters
const RAW_LATEX_PATTERN = /\\[a-zA-Z]+|[\^_]\{|[\^_][0-9a-zA-Z]/;

/**
 * Splits a text segment into sub-segments where contiguous raw-LaTeX
 * tokens (like `9! \times 2!`) are wrapped as inline math.
 */
function splitRawLatex(text: string): React.ReactNode[] {
  // Match: sequences containing LaTeX commands (\word), superscripts or subscripts
  const rawMathRegex = /([^\s]*(?:\\[a-zA-Z]+|[\^_]\{[^}]*\}|[\^_][0-9a-zA-Z])[^\s]*(?:\s+[^\s]*(?:\\[a-zA-Z]+|[\^_]\{[^}]*\}|[\^_][0-9a-zA-Z])[^\s]*)*)/g;

  const result: React.ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = rawMathRegex.exec(text)) !== null) {
    // Push plain text before this match
    if (match.index > lastIndex) {
      result.push(<span key={lastIndex}>{text.slice(lastIndex, match.index)}</span>);
    }
    // Render the matched portion as inline math
    const mathExpr = match[1];
    try {
      result.push(<InlineMath key={match.index} math={mathExpr} />);
    } catch {
      result.push(<span key={match.index}>{mathExpr}</span>);
    }
    lastIndex = match.index + match[0].length;
  }

  // Remaining plain text
  if (lastIndex < text.length) {
    result.push(<span key={lastIndex}>{text.slice(lastIndex)}</span>);
  }

  return result.length > 0 ? result : [<span key={0}>{text}</span>];
}

export function MathRenderer({ content, className = '' }: MathRendererProps) {
  if (!content) return null;

  // Step 1: Split by explicit $$ or $ delimiters first
  const delimiterRegex = /(\$\$[\s\S]+?\$\$|\$[\s\S]+?\$)/g;
  const segments = content.split(delimiterRegex);

  return (
    <span className={`math-renderer whitespace-pre-wrap leading-relaxed ${className}`}>
      {segments.map((segment, index) => {
        if (segment.startsWith('$$') && segment.endsWith('$$')) {
          const math = segment.slice(2, -2);
          try {
            return <BlockMath key={index} math={math} />;
          } catch {
            return <span key={index}>{segment}</span>;
          }
        } else if (segment.startsWith('$') && segment.endsWith('$')) {
          const math = segment.slice(1, -1);
          try {
            return <InlineMath key={index} math={math} />;
          } catch {
            return <span key={index}>{segment}</span>;
          }
        }

        // Step 2: For plain text segments, check for raw LaTeX commands
        if (RAW_LATEX_PATTERN.test(segment)) {
          return <span key={index}>{splitRawLatex(segment)}</span>;
        }

        // Pure plain text
        return <span key={index}>{segment}</span>;
      })}
    </span>
  );
}
