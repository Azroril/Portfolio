import React, { useEffect, useState } from 'react';

const DIGITS = [
  '0', '1', '2', '3', '4', '5', '6', '7', '8', '9',
  '0', '1', '2', '3', '4', '5', '6', '7', '8', '9',
  '0', '1', '2', '3', '4', '5', '6', '7', '8', '9',
];

export function Roller({ value, triggerKey, className = '' }) {
  const [settledKey, setSettledKey] = useState('');
  const str = String(value);
  const currentKey = `${str}-${triggerKey ?? ''}`;
  const settled = settledKey === currentKey;

  useEffect(() => {
    let raf1 = 0;
    let raf2 = 0;
    raf1 = requestAnimationFrame(() => {
      raf2 = requestAnimationFrame(() => setSettledKey(currentKey));
    });
    return () => {
      cancelAnimationFrame(raf1);
      cancelAnimationFrame(raf2);
    };
  }, [currentKey]);

  let digitIndex = 0;

  return (
    <span className={`roller ${className}`} aria-label={str}>
      {Array.from(str).map((ch, idx) => {
        if (!/[0-9]/.test(ch)) {
          return (
            <span key={`c-${idx}-${ch}`} className="roller-c" aria-hidden="true">
              {ch}
            </span>
          );
        }

        const num = parseInt(ch, 10);
        const turns = digitIndex % 2 === 0 ? 2 : 1;
        const targetRow = turns * 10 + num;
        const delay = 0.08 + digitIndex * 0.07;
        const duration = 0.9 + (turns === 2 ? 0.45 : 0.2);
        digitIndex += 1;

        return (
          <span key={`d-${idx}-${str}`} className="roller-d" aria-hidden="true">
            <span className="roller-ghost">{ch}</span>
            <span
              className="roller-col"
              style={{
                transform: settled ? `translateY(-${targetRow}em)` : 'translateY(0em)',
                transitionDelay: `${delay}s`,
                transitionDuration: `${duration}s`,
              }}
            >
              {DIGITS.map((d, j) => (
                <span key={j}>{d}</span>
              ))}
            </span>
          </span>
        );
      })}
    </span>
  );
}
