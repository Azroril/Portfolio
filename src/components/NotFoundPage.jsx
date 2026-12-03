import React from 'react';
import { ArrowIcon } from './Glyph';
import { KineticLetters } from './KineticText';

export function NotFoundPage({ pathname, onNavigate }) {
  return (
    <section className="nf-wrap" aria-label="404 Page Not Found">
      <div className="nf-in">
        <div className="nf-code" aria-hidden="true">
          <span className="nf-outline">404</span>
          <span className="nf-glow">404</span>
        </div>

        <p className="kick" style={{ justifyContent: 'center', gap: '12px' }}>
          <span>Status 404 · Host Unreachable</span>
        </p>

        <h1 className="nf-title">
          <KineticLetters text="Packet dropped at this route." />
        </h1>

        <p className="nf-sub">
          No portfolio section or write-up exists at <code>{pathname}</code>. Check the URL or head
          back to the main showcase or Cybersecurity &amp; Networking blog.
        </p>

        <div className="nf-actions">
          <button
            type="button"
            className="btn btn-solid"
            onClick={() => onNavigate('/')}
          >
            Back to portfolio
            <ArrowIcon />
          </button>
          <button
            type="button"
            className="btn btn-glass"
            onClick={() => onNavigate('/blog')}
          >
            Open Security &amp; Networking Blog
          </button>
        </div>
      </div>
    </section>
  );
}
