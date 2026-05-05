import React from 'react';
import 'katex/dist/katex.min.css';
import { InlineMath, BlockMath } from 'react-katex';

interface MathRendererProps {
  content: string;
  className?: string;
}

export function MathRenderer({ content, className = '' }: MathRendererProps) {
  if (!content) return null;

  // Regex to parse $$...$$ for block math and $...$ for inline math
  const regex = /(\$\$[\s\S]+?\$\$|\$[\s\S]+?\$)/g;
  const segments = content.split(regex);

  return (
    <span className={`math-renderer whitespace-pre-wrap leading-relaxed ${className}`}>
      {segments.map((segment, index) => {
        if (segment.startsWith('$$') && segment.endsWith('$$')) {
          const math = segment.slice(2, -2);
          return <BlockMath key={index} math={math} />;
        } else if (segment.startsWith('$') && segment.endsWith('$')) {
          const math = segment.slice(1, -1);
          return <InlineMath key={index} math={math} />;
        }
        // Normal text
        return <span key={index}>{segment}</span>;
      })}
    </span>
  );
}
