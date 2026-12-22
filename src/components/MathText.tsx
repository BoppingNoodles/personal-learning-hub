import React, { useMemo } from 'react';
import katex from 'katex';
import type { TableData } from '../types';

function renderKatex(tex: string, displayMode: boolean): string {
  try {
    return katex.renderToString(tex, {
      displayMode,
      throwOnError: false,
      strict: false,
      trust: false,
    });
  } catch {
    return tex;
  }
}

interface Segment {
  kind: 'text' | 'inline-math' | 'display-math' | 'bold' | 'italic' | 'code';
  content: string;
}

function parseRichText(input: string): Segment[] {
  const out: Segment[] = [];
  let i = 0;
  let buf = '';

  const flush = () => {
    if (buf) {
      out.push({ kind: 'text', content: buf });
      buf = '';
    }
  };

  while (i < input.length) {
    // Display math $$...$$
    if (input[i] === '$' && input[i + 1] === '$') {
      const end = input.indexOf('$$', i + 2);
      if (end !== -1) {
        flush();
        out.push({ kind: 'display-math', content: input.slice(i + 2, end) });
        i = end + 2;
        continue;
      }
    }
    // Inline math $...$
    if (input[i] === '$') {
      const end = input.indexOf('$', i + 1);
      if (end !== -1 && end > i + 1) {
        flush();
        out.push({ kind: 'inline-math', content: input.slice(i + 1, end) });
        i = end + 1;
        continue;
      }
    }
    // Bold **...**
    if (input[i] === '*' && input[i + 1] === '*') {
      const end = input.indexOf('**', i + 2);
      if (end !== -1) {
        flush();
        out.push({ kind: 'bold', content: input.slice(i + 2, end) });
        i = end + 2;
        continue;
      }
    }
    // Code `...`
    if (input[i] === '`') {
      const end = input.indexOf('`', i + 1);
      if (end !== -1) {
        flush();
        out.push({ kind: 'code', content: input.slice(i + 1, end) });
        i = end + 1;
        continue;
      }
    }
    // Italic *...* (single, not followed by space)
    if (input[i] === '*' && input[i + 1] && input[i + 1] !== ' ') {
      const end = input.indexOf('*', i + 1);
      if (end !== -1 && input[end - 1] !== ' ') {
        flush();
        out.push({ kind: 'italic', content: input.slice(i + 1, end) });
        i = end + 1;
        continue;
      }
    }
    buf += input[i];
    i++;
  }
  flush();
  return out;
}

export const MathText: React.FC<{ text: string; className?: string }> = React.memo(({ text, className }) => {
  const segments = useMemo(() => parseRichText(text), [text]);
  return (
    <span className={className}>
      {segments.map((seg, idx) => {
        if (seg.kind === 'display-math') {
          return (
            <span
              key={idx}
              className="math-block"
              style={{ display: 'block' }}
              dangerouslySetInnerHTML={{ __html: renderKatex(seg.content, true) }}
            />
          );
        }
        if (seg.kind === 'inline-math') {
          return (
            <span
              key={idx}
              dangerouslySetInnerHTML={{ __html: renderKatex(seg.content, false) }}
            />
          );
        }
        if (seg.kind === 'bold') {
          return (
            <strong key={idx}>
              <MathText text={seg.content} />
            </strong>
          );
        }
        if (seg.kind === 'italic') {
          return (
            <em key={idx}>
              <MathText text={seg.content} />
            </em>
          );
        }
        if (seg.kind === 'code') {
          return (
            <code
              key={idx}
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: '0.88em',
                background: 'var(--surface-tint)',
                padding: '1px 5px',
                borderRadius: '3px',
              }}
            >
              {seg.content}
            </code>
          );
        }
        return <React.Fragment key={idx}>{seg.content}</React.Fragment>;
      })}
    </span>
  );
});

export const MathBlock: React.FC<{ tex: string }> = React.memo(({ tex }) => {
  const html = useMemo(() => renderKatex(tex, true), [tex]);
  return <div className="math-block" dangerouslySetInnerHTML={{ __html: html }} />;
});

export const AnswerText: React.FC<{ text: string }> = ({ text }) => {
  // Some generators store raw LaTeX (e.g. "\frac{3}{8}"), while MCQ generators store prose with inline $...$.
  const hasDollar = text.includes('$');
  const looksLikeProse = !text.includes('\\') && /[a-zA-Z]{3,}\s+[a-zA-Z]{2,}/.test(text);
  const formatted = hasDollar || looksLikeProse ? text : `$${text}$`;
  return <MathText text={formatted} />;
};

export const JointTableView: React.FC<{ data: TableData }> = ({ data }) => (
  <div style={{ overflowX: 'auto' }}>
    <table className="joint-table">
      <thead>
        <tr>
          <th>
            {data.rowLabel} \ {data.colLabel}
          </th>
          {data.cols.map((col, j) => (
            <th key={j}>
              <MathText text={col} />
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {data.rows.map((row, i) => (
          <tr key={i}>
            <th>
              <MathText text={row} />
            </th>
            {data.cells[i].map((cell, j) => (
              <td key={j}>
                <MathText text={cell} />
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);
