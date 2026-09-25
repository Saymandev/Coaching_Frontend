
import React, { Fragment, useMemo } from "react";
import "katex/dist/katex.min.css";
import { InlineMath, BlockMath } from "react-katex";

interface MathRendererProps {
  content: string;
  className?: string;
}

type Segment =
  | {
      type: "text";
      value: string;
    }
  | {
      type: "inline";
      value: string;
    }
  | {
      type: "block";
      value: string;
    };

/**
 * Normalize only harmless Unicode characters.
 *
 * IMPORTANT:
 * We do NOT simplify or modify mathematical expressions.
 */
function normalizeMath(value: string): string {
  return value
    .replace(/\u00a0/g, " ")
    .replace(/−/g, "-");
}

/**
 * Find matching } while supporting nested braces.
 *
 * Example:
 * \frac{a}{\frac{b}{c}}
 */
function findMatchingBrace(
  text: string,
  start: number
): number {
  if (text[start] !== "{") {
    return -1;
  }

  let depth = 0;

  for (let i = start; i < text.length; i++) {
    const char = text[i];

    // Skip escaped characters.
    if (char === "\\") {
      i++;
      continue;
    }

    if (char === "{") {
      depth++;
    }

    if (char === "}") {
      depth--;

      if (depth === 0) {
        return i;
      }
    }
  }

  return -1;
}

/**
 * Determines whether a string looks like raw LaTeX.
 *
 * This is intentionally conservative so normal text
 * does not accidentally become math.
 */
function looksLikeRawMath(value: string): boolean {
  const text = value.trim();

  if (!text) {
    return false;
  }

  // Strong LaTeX commands.
  if (
    /\\(frac|dfrac|tfrac|sqrt|pi|alpha|beta|gamma|delta|epsilon|theta|lambda|mu|sigma|omega|Delta|Gamma|Sigma|Omega|pm|mp|times|div|cdot|le|ge|neq|approx|equiv|infty|sum|prod|int|lim|sin|cos|tan|log|ln|left|right|vec|overline|underline|mathrm|mathbf|mathbb|text)\b/.test(
      text
    )
  ) {
    return true;
  }

  // Simple chemistry/math:
  //
  // H_2O
  // SO_4^{2-}
  // x^2
  // x_1
  // 10^{-3}
  //
  if (
    /^[A-Za-z0-9]+(?:[_^](?:\{[^{}]+\}|[A-Za-z0-9+\-]+))+[A-Za-z0-9]*$/.test(
      text
    )
  ) {
    return true;
  }

  return false;
}

/**
 * Parse explicit:
 *
 * $$ block math $$
 * $ inline math $
 */
function parseDelimitedContent(
  content: string
): Segment[] {
  const segments: Segment[] = [];

  let index = 0;
  let textStart = 0;

  while (index < content.length) {
    /*
     * Block math: $$...$$
     */
    if (content.startsWith("$$", index)) {
      if (textStart < index) {
        segments.push({
          type: "text",
          value: content.slice(textStart, index),
        });
      }

      const closeIndex = content.indexOf(
        "$$",
        index + 2
      );

      // No closing $$ -> preserve as text.
      if (closeIndex === -1) {
        segments.push({
          type: "text",
          value: content.slice(index),
        });

        return segments;
      }

      segments.push({
        type: "block",
        value: content.slice(index + 2, closeIndex),
      });

      index = closeIndex + 2;
      textStart = index;

      continue;
    }

    /*
     * Inline math: $...$
     */
    if (content[index] === "$") {
      // Ignore escaped dollar sign.
      if (
        index > 0 &&
        content[index - 1] === "\\"
      ) {
        index++;
        continue;
      }

      if (textStart < index) {
        segments.push({
          type: "text",
          value: content.slice(textStart, index),
        });
      }

      let closeIndex = index + 1;

      while (closeIndex < content.length) {
        if (
          content[closeIndex] === "$" &&
          content[closeIndex - 1] !== "\\"
        ) {
          break;
        }

        closeIndex++;
      }

      // No closing $ -> preserve as text.
      if (closeIndex >= content.length) {
        segments.push({
          type: "text",
          value: content.slice(index),
        });

        return segments;
      }

      const math = content.slice(
        index + 1,
        closeIndex
      );

      // Empty $...$
      if (!math.trim()) {
        segments.push({
          type: "text",
          value: "$$",
        });

        index = closeIndex + 1;
        textStart = index;

        continue;
      }

      segments.push({
        type: "inline",
        value: math,
      });

      index = closeIndex + 1;
      textStart = index;

      continue;
    }

    index++;
  }

  if (textStart < content.length) {
    segments.push({
      type: "text",
      value: content.slice(textStart),
    });
  }

  if (segments.length === 0) {
    segments.push({
      type: "text",
      value: content,
    });
  }

  return segments;
}

/**
 * Detect legacy/raw LaTeX such as:
 *
 * H_2O
 * SO_4^{2-}
 * x^2
 * 10^{-3}
 * \frac{2\pi}{\pi^2}s
 */
function splitRawLatex(text: string): Segment[] {
  const segments: Segment[] = [];

  let plainStart = 0;
  let index = 0;

  while (index < text.length) {
    const char = text[index];

    /*
     * ---------------------------------------------------------
     * Case 1: LaTeX command
     *
     * Example:
     * \frac{2\pi}{\pi^2}s
     * ---------------------------------------------------------
     */
    if (char === "\\") {
      const commandMatch = text
        .slice(index)
        .match(/^\\[A-Za-z]+/);

      if (commandMatch) {
        let end = index + commandMatch[0].length;

        // Consume {...} arguments.
        while (
          end < text.length &&
          text[end] === "{"
        ) {
          const closing = findMatchingBrace(
            text,
            end
          );

          if (closing === -1) {
            break;
          }

          end = closing + 1;
        }

        // Continue through superscripts/subscripts.
        while (
          end < text.length &&
          (text[end] === "_" ||
            text[end] === "^")
        ) {
          end++;

          if (text[end] === "{") {
            const closing = findMatchingBrace(
              text,
              end
            );

            if (closing === -1) {
              break;
            }

            end = closing + 1;
          } else if (end < text.length) {
            end++;
          }
        }

        const candidate = text
          .slice(index, end)
          .trim();

        if (looksLikeRawMath(candidate)) {
          if (index > plainStart) {
            segments.push({
              type: "text",
              value: text.slice(
                plainStart,
                index
              ),
            });
          }

          segments.push({
            type: "inline",
            value: candidate,
          });

          index = end;
          plainStart = end;

          continue;
        }
      }
    }

    /*
     * ---------------------------------------------------------
     * Case 2: _ or ^
     *
     * Example:
     * H_2O
     * SO_4^{2-}
     * x^2
     * ---------------------------------------------------------
     */
    if (char === "_" || char === "^") {
      let start = index - 1;

      /*
       * Find beginning of preceding token.
       */
      while (
        start > 0 &&
        /[A-Za-z0-9]/.test(text[start - 1])
      ) {
        start--;
      }

      /*
       * Must have a valid preceding token.
       */
      if (
        start >= 0 &&
        /[A-Za-z0-9]/.test(text[index - 1])
      ) {
        let end = index + 1;

        /*
         * {...}
         */
        if (text[end] === "{") {
          const closing = findMatchingBrace(
            text,
            end
          );

          if (closing !== -1) {
            end = closing + 1;
          }
        }

        /*
         * Simple single character:
         *
         * x^2
         * x_1
         */
        else if (end < text.length) {
          end++;
        }

        /*
         * Chemistry continuation:
         *
         * H_2O
         * C_6H_12O_6
         */
        while (
          end < text.length &&
          /[A-Za-z0-9]/.test(text[end])
        ) {
          /*
           * Stop before normal word continuation
           * unless another _ or ^ follows.
           */
          if (
            /[A-Za-z]/.test(text[end]) &&
            text[end - 1] !== "}"
          ) {
            break;
          }

          end++;
        }

        const candidate = text
          .slice(start, end)
          .trim();

        if (looksLikeRawMath(candidate)) {
          if (start > plainStart) {
            segments.push({
              type: "text",
              value: text.slice(
                plainStart,
                start
              ),
            });
          }

          segments.push({
            type: "inline",
            value: candidate,
          });

          index = end;
          plainStart = end;

          continue;
        }
      }
    }

    index++;
  }

  /*
   * Remaining text.
   */
  if (plainStart < text.length) {
    segments.push({
      type: "text",
      value: text.slice(plainStart),
    });
  }

  if (segments.length === 0) {
    return [
      {
        type: "text",
        value: text,
      },
    ];
  }

  return segments;
}

/**
 * Safe KaTeX rendering.
 *
 * throwOnError=false prevents a malformed expression
 * from crashing the entire page/report.
 */
function RenderMath({
  math,
  block = false,
}: {
  math: string;
  block?: boolean;
}) {
  const normalized = normalizeMath(math);

  if (!normalized.trim()) {
    return null;
  }

  if (block) {
    return (
      <BlockMath
        math={normalized}
        errorColor="#cc0000"
        renderError={(error) => (
          <span style={{ color: "#cc0000" }}>{error.message}</span>
        )}
      />
    );
  }

  return (
    <InlineMath
      math={normalized}
      errorColor="#cc0000"
      renderError={(error) => (
        <span style={{ color: "#cc0000" }}>{error.message}</span>
      )}
    />
  );
}

/**
 * Main MathRenderer component.
 */
export function MathRenderer({
  content,
  className = "",
}: MathRendererProps) {
  const rendered = useMemo(() => {
    if (!content) {
      return null;
    }

    /*
     * STEP 1
     *
     * Explicit $...$ and $$...$$ are parsed first.
     */
    const delimited =
      parseDelimitedContent(content);

    /*
     * STEP 2
     *
     * Only normal text gets raw-LaTeX detection.
     */
    const finalSegments: Segment[] = [];

    for (const segment of delimited) {
      if (segment.type === "text") {
        finalSegments.push(
          ...splitRawLatex(segment.value)
        );
      } else {
        finalSegments.push(segment);
      }
    }

    return finalSegments.map(
      (segment, index) => {
        const key = `${segment.type}-${index}`;

        if (segment.type === "block") {
          return (
            <RenderMath
              key={key}
              math={segment.value}
              block
            />
          );
        }

        if (segment.type === "inline") {
          return (
            <RenderMath
              key={key}
              math={segment.value}
            />
          );
        }

        return (
          <Fragment key={key}>
            {segment.value}
          </Fragment>
        );
      }
    );
  }, [content]);

  if (!content) {
    return null;
  }

  return (
    <span
      className={[
        "math-renderer",
        "whitespace-pre-wrap",
        "leading-relaxed",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      {rendered}
    </span>
  );
}

export default MathRenderer;


