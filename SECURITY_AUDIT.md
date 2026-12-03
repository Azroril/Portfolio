# Security, Quality & Deployment Audit Report

**Project:** `sanjeev-khatri-portfolio` (`Azroril`)  
**Stack:** React `^19.0.0`, Vite `^6.2.0`, Three.js `^0.175.0`, Lenis `^1.1.20`  
**Audit Scope:** Full source code (`src/`), static assets (`public/`), build output (`dist/`), configuration (`index.html`, `vite.config.js`, `package.json`, `package-lock.json`), dependency audit, accessibility, SEO, and Cloudflare Pages / GitHub readiness.

> **Disclaimer:** Static portfolios have a reduced server-side attack surface, but client-side security depends on proper browser headers, dependency hygiene, safe DOM/URL handling, and hosting configuration. Ongoing monitoring and post-deploy verification remain necessary.

---

## 1. Executive Summary

A read-only audit followed by local remediation was completed across the portfolio codebase. No secrets, API keys, private keys, or backend credentials were found in source files or build artifacts. Several medium and high-priority hardening, routing, accessibility, performance, and SEO gaps were identified and resolved locally.

---

## 2. Detailed Findings & Remediation Status

| ID | Severity | Finding | Location | Remediation Applied | Status |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **AUD-01** | High | Missing `.gitignore`, CI checks, Dependabot, and `SECURITY.md` for public GitHub readiness | Project root, `.github/` | Created `.gitignore`, `.github/workflows/ci.yml`, `.github/workflows/codeql.yml`, `.github/dependabot.yml`, `SECURITY.md` | **Fixed locally** (GitHub branch protection & secret scanning require manual enablement on GitHub) |
| **AUD-02** | High | Missing Cloudflare Pages SPA rewrites (`_redirects`) and real HTTP 404 handling | `public/_redirects`, `vite.config.js` | Added `/blog` & `/blog/*` -> `/index.html 200` in `public/_redirects` and Vite `closeBundle` hook copying `dist/index.html` to `dist/404.html` | **Fixed locally** (verify HTTP statuses after Cloudflare deploy) |
| **AUD-03** | High | Missing visible `:focus-visible` keyboard focus rings & input `outline: none` suppression | `src/styles/main.css` | Added global `:focus-visible` indicator and focus-visible rings on inputs/textareas/search | **Fixed locally** |
| **AUD-04** | Medium | Missing Cloudflare security headers (`CSP`, `HSTS`, `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`) | `public/_headers` | Added `public/_headers` with tested CSP supporting Google Fonts and WebGL/React inline style props while keeping `script-src 'self'` strict | **Fixed locally** (verify live headers after Cloudflare deploy) |
| **AUD-05** | Medium | Uncaught `URIError` on malformed `%` sequences in `/blog/<slug>` route parsing | `src/App.jsx` -> `src/utils/security.js` | Extracted `parseRoute` into `src/utils/security.js` with `try/catch` around `decodeURIComponent`, length/slash checks, and fallback to 404 | **Fixed & unit-tested** (`scripts/verify.mjs`) |
| **AUD-06** | Medium | Missing `sitemap.xml` closing tags (`</priority>` closing `<changefreq>`) and missing SEO metadata / 404 `noindex` | `public/sitemap.xml`, `index.html`, `src/App.jsx` | Fixed all `<changefreq>` closing tags, added `og:*` / Twitter / canonical / manifest metadata, added dynamic `noindex, nofollow` for 404 views, and added XML validation to `scripts/verify.mjs` | **Fixed & tested** |
| **AUD-07** | Medium | Certificate modal lacked keyboard focus trap and focus restoration | `src/components/CertificateModal.jsx` | Added `Tab`/`Shift+Tab` focus trap, initial focus on close button, and focus restoration on close | **Fixed locally** |
| **AUD-08** | Medium | Missing `prefers-reduced-motion` support and skip-to-content link | `src/App.jsx`, `src/components/ThreeStage.jsx`, `src/styles/main.css` | Added `.skip-link`, paused Three.js loop & Lenis smooth scroll when `prefers-reduced-motion: reduce` is enabled, and disabled CSS animations under reduced motion | **Fixed locally** |
| **AUD-09** | Medium | No ESLint or automated test suite; single `808.97 kB` JS bundle and oversized PNGs (`azroril-logo.png` 384 KB, `ethical-hacking-pentest.png` 2.02 MB) | `package.json`, `vite.config.js`, `public/` | Added ESLint (`npm run lint`) + `scripts/verify.mjs` (`npm test`), fixed 5 ESLint errors, split `vendor-three` / `vendor-react` + lazy route/modal chunks (main entry reduced to `47.33 kB`), optimized logo to `28.4 KB` and oversized certificate PNG | **Fixed & verified** |
| **AUD-10** | Low | Personal mobile phone number exposed publicly in client bundle (`PROFILE.phone`) | `src/data/portfolioData.js`, `src/App.jsx` | Removed personal phone number from `portfolioData.js`, contact bar, and footer; added automated check in `scripts/verify.mjs` | **Fixed & tested** |
| **AUD-11** | Low | Low `--dim` contrast (`rgba(226, 232, 255, 0.4)`), missing `maxLength`/CRLF sanitization on contact form, `BlogPage` `role="tablist"` mismatch, `rel="noreferrer"` without explicit `noopener` | `src/styles/main.css`, `src/App.jsx`, `src/components/BlogPage.jsx`, `src/components/CertificateModal.jsx` | Raised `--dim` to `rgba(226, 232, 255, 0.6)`, added `sanitizeText` & `isSafeHref`, added `maxLength`, switched blog filters to `aria-pressed`, and enforced `rel="noopener noreferrer"` | **Fixed & tested** |
| **AUD-12** | Info | Placeholder domain (`https://azroril.pages.dev`) used in canonical/sitemap/robots | `index.html`, `public/robots.txt`, `public/sitemap.xml` | Clearly marked with `PLACEHOLDER_DOMAIN` comments for replacement once final custom domain is attached | **Documented** |

---

## 3. Secrets & Credentials Scan

- Checked all files across `src/`, `public/`, `index.html`, `vite.config.js`, `package.json`, and `dist/`:
  - **0 `.env*`, `.pem`, `.key`, `.pfx`, `.p12` files found.**
  - **0 API keys, access tokens, passwords, or private keys found.**
  - **0 source maps (`.map`) emitted in `dist/`.**
- Verified `npm audit --json`: **0 vulnerabilities** across all dependencies (`0` critical, `0` high, `0` moderate, `0` low).

---

## 4. Remaining Manual Actions

1. Initialize Git, review documentation, and push to a public GitHub repository (kept uninitialized locally by request).
2. Enable GitHub **Secret Scanning**, **Push Protection**, **Dependabot alerts**, and **Branch Protection** on `main` (require `CI Security & Build Checks` to pass before merge).
3. Replace placeholder domain `https://azroril.pages.dev` in `index.html`, `public/robots.txt`, and `public/sitemap.xml` once your custom domain is connected on Cloudflare Pages.
4. Verify live HTTP response headers (`CSP`, `HSTS`, `X-Frame-Options`, `X-Content-Type-Options`) and `404` status behavior after your first Cloudflare Pages deployment.
