import React from 'react';

interface Props {
  label: string;
  done: number;
  pct: number;
}

export const ProgressCell: React.FC<Props> = ({ label, done, pct }) => {
  if (done === 0 && pct === 0) {
    return <span className="muted" style={{ fontSize: 12.5 }}>Not started</span>;
  }
  return (
    <div className="prog-wrap">
      <span>{label}</span>
      <div className="prog-track">
        <span style={{ width: `${Math.min(100, Math.max(0, pct))}%` }} />
      </div>
    </div>
  );
};
