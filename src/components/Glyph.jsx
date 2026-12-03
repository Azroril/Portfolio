import React from 'react';

export function BrandMark({ size = 28, className = '' }) {
  return (
    <img
      src="/azroril-logo.png"
      alt="Azroril logo"
      className={`mark brand-mark-img ${className}`}
      style={{ height: `${size}px`, width: 'auto' }}
    />
  );
}

export function ArrowIcon({ rotated = false }) {
  return (
    <svg
      className="arw"
      width="14"
      height="14"
      viewBox="0 0 14 14"
      aria-hidden="true"
      style={{ transform: rotated ? 'rotate(45deg)' : 'rotate(0deg)' }}
    >
      <path
        d="M1 7h11M7.5 2.5 12 7l-4.5 4.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function TickIcon() {
  return (
    <svg className="tick" viewBox="0 0 20 20" aria-hidden="true">
      <circle cx="10" cy="10" r="8.5" />
      <path d="M6 10.4l2.6 2.6L14 7.6" />
    </svg>
  );
}

export function GlobeIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
      <circle cx="9" cy="9" r="7.3" fill="none" stroke="currentColor" strokeWidth="1.3" />
      <path
        d="M1.7 9h14.6M9 1.7c2.2 2.1 3.2 4.5 3.2 7.3S11.2 14.2 9 16.3M9 1.7C6.8 3.8 5.8 6.2 5.8 9s1 5.2 3.2 7.3"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.3"
      />
    </svg>
  );
}

export function SkillGlyph({ type, size = 18 }) {
  const common = {
    width: size,
    height: size,
    viewBox: '0 0 48 48',
    'aria-hidden': true,
    className: 'glyph',
  };

  switch (type) {
    case 'web':
      return (
        <svg {...common}>
          <path
            d="M8 10h32v28H8ZM8 18h32M20 18v20M24 26h12"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'code':
      return (
        <svg {...common}>
          <path
            d="M6 10h36v28H6ZM6 16h36M10 13h0.1M14 13h0.1M19 24l-5 4 5 4M29 24l5 4-5 4M26 22l-4 12"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'git':
      return (
        <svg {...common}>
          <path
            d="M14 10v28M14 26c0-6 20-4 20-12M14 10a4 4 0 1 0 0.01 0ZM14 38a4 4 0 1 0 0.01 0ZM34 14a4 4 0 1 0 0.01 0Z"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'server':
      return (
        <svg {...common}>
          <path
            d="M9 10h30v10H9ZM9 28h30v10H9ZM15 15h0.1M15 33h0.1M23 15h10M23 33h10M24 20v8"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'terminal':
      return (
        <svg {...common}>
          <path
            d="M8 10h32v28H8ZM15 20l6 5-6 5M24 30h9"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'network':
      return (
        <svg {...common}>
          <path
            d="M24 10a5 5 0 1 0 0.01 0ZM12 34a5 5 0 1 0 0.01 0ZM36 34a5 5 0 1 0 0.01 0ZM24 15v9M24 24l-12 5M24 24l12 5"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'shield':
      return (
        <svg {...common}>
          <path
            d="M24 7l14 6v11c0 9-6 14.5-14 17-8-2.5-14-8-14-17V13ZM18 24l4 4 8-8"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'layers':
      return (
        <svg {...common}>
          <path
            d="M24 8 40 16 24 24 8 16ZM8 24l16 8 16-8M8 32l16 8 16-8"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    default:
      return (
        <svg {...common}>
          <path
            d="M24 8a16 16 0 1 0 0.01 0ZM29 19l-3 7-7 3 3-7Z"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
  }
}
