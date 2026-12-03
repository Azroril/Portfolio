import React from 'react';

export function KineticLetters({ text, className = '' }) {
  const words = text.split(' ');
  let globalIdx = 0;
  const totalChars = text.length;
  const mid = (totalChars - 1) / 2;

  return (
    <span className={`letters ${className}`} aria-label={text}>
      {words.map((word, wIdx) => {
        const wordNode = (
          <span key={`w-${wIdx}`} className="lt-word">
            {Array.from(word).map((ch) => {
              const idx = globalIdx++;
              const d = idx - mid;
              const ad = Math.abs(d);
              return (
                <span
                  key={`c-${idx}`}
                  aria-hidden="true"
                  className="lt"
                  style={{
                    '--i': idx,
                    '--d': d.toFixed(1),
                    '--ad': ad.toFixed(1),
                  }}
                >
                  {ch}
                </span>
              );
            })}
          </span>
        );

        if (wIdx < words.length - 1) {
          const spaceIdx = globalIdx++;
          return (
            <React.Fragment key={`f-${wIdx}`}>
              {wordNode}
              <span
                aria-hidden="true"
                className="lt lt-sp"
                style={{ '--i': spaceIdx }}
              >
                {'\u00A0'}
              </span>
            </React.Fragment>
          );
        }

        return wordNode;
      })}
    </span>
  );
}
