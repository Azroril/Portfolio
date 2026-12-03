import React, { useEffect, useRef, useState } from 'react';
import { BrandMark } from './Glyph';
import { isSafeHref } from '../utils/security';

export function CertificateModal({ cert, onClose, onPrev, onNext }) {
  const [failedCertId, setFailedCertId] = useState(null);
  const modalRef = useRef(null);
  const closeBtnRef = useRef(null);
  const prevFocusRef = useRef(null);
  const imgFailed = failedCertId === cert?.id;

  useEffect(() => {
    if (!cert) return;
    prevFocusRef.current = document.activeElement;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    requestAnimationFrame(() => {
      closeBtnRef.current?.focus();
    });

    const onKey = (e) => {
      if (e.key === 'Escape') {
        onClose();
        return;
      }
      if (e.key === 'ArrowLeft') {
        onPrev?.();
        return;
      }
      if (e.key === 'ArrowRight') {
        onNext?.();
        return;
      }
      if (e.key === 'Tab' && modalRef.current) {
        const focusables = modalRef.current.querySelectorAll(
          'button:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])'
        );
        if (!focusables.length) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', onKey);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
      if (prevFocusRef.current && typeof prevFocusRef.current.focus === 'function') {
        prevFocusRef.current.focus();
      }
    };
  }, [cert, onClose, onPrev, onNext]);

  if (!cert) return null;

  const showImage = Boolean(cert.image && !imgFailed);

  return (
    <div
      className="cert-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="cert-modal-title"
      style={{ '--acc': cert.accent }}
      onClick={onClose}
    >
      <div ref={modalRef} className="cert-modal glass" onClick={(e) => e.stopPropagation()}>
        {/* Top bar matching reference layout, themed to #060918 + --acc */}
        <header className="cert-modal-head">
          <div className="cert-modal-meta">
            <span className="cert-modal-tag">// VERIFIED_CREDENTIAL</span>
            <h3 id="cert-modal-title" className="cert-modal-title">
              {cert.title}
            </h3>
          </div>

          <div className="cert-modal-head-actions">
            <button
              type="button"
              className="cert-modal-nav"
              aria-label="Previous certificate"
              onClick={onPrev}
            >
              ‹
            </button>
            <button
              type="button"
              className="cert-modal-nav"
              aria-label="Next certificate"
              onClick={onNext}
            >
              ›
            </button>
            <button
              ref={closeBtnRef}
              type="button"
              className="cert-modal-close"
              aria-label="Close certificate viewer"
              onClick={onClose}
            >
              ✕
            </button>
          </div>
        </header>

        {/* Center framed certificate sheet */}
        <div className="cert-modal-stage">
          {showImage ? (
            <img
              src={cert.image}
              alt={`${cert.title} certificate issued by ${cert.issuer}`}
              className="cert-modal-img"
              loading="lazy"
              onError={() => setFailedCertId(cert.id)}
            />
          ) : (
            <div className="cert-sheet">
              <div className="cert-sheet-band">
                <div className="cert-sheet-org">
                  <BrandMark size={26} />
                  <span>{cert.issuer}</span>
                </div>
                <span className="cert-sheet-seal">{cert.badge}</span>
              </div>

              <div className="cert-sheet-gold" />

              <div className="cert-sheet-body">
                <p className="cert-sheet-pill">{cert.category}</p>
                <h4 className="cert-sheet-heading">CERTIFICATE</h4>
                <p className="cert-sheet-subhead">OF COMPLETION &amp; ACHIEVEMENT</p>

                <p className="cert-sheet-intro">This credential is proudly awarded to</p>
                <p className="cert-sheet-recipient">Sanjeev Khatri</p>
                <div className="cert-sheet-rule" />

                <p className="cert-sheet-desc">
                  For successfully completing <strong>{cert.title}</strong> under{' '}
                  <strong>{cert.issuer}</strong>.
                </p>

                <div className="cert-sheet-details">
                  <div>
                    <span>Date / Status</span>
                    <strong>{cert.date}</strong>
                  </div>
                  <div>
                    <span>Domain</span>
                    <strong>{cert.category}</strong>
                  </div>
                </div>
              </div>

              <div className="cert-sheet-gold" />
            </div>
          )}
        </div>

        {/* Bottom bar matching ISSUER // CATEGORY // */}
        <footer className="cert-modal-foot">
          <div className="cert-modal-foot-info">
            <span>
              <em>ISSUER //</em> {cert.issuer}
            </span>
            <span>
              <em>CATEGORY //</em> {cert.category}
            </span>
            <span>
              <em>DATE //</em> {cert.date}
            </span>
          </div>

          <a
            href={isSafeHref(cert.url) ? cert.url : '#'}
            target="_blank"
            rel="noopener noreferrer"
            className="cert-modal-ext"
          >
            {cert.verifyLabel || 'Verify credential →'}
          </a>
        </footer>
      </div>
    </div>
  );
}
