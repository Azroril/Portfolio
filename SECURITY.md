# Security Policy

## Scope

This repository hosts the static client-side portfolio website for **Sanjeev Khatri (`Azroril`)**, built with React, Vite, and Three.js and deployed on Cloudflare Pages. There are no backend databases, server-side user accounts, or private API endpoints in this repository.

## Supported Versions

Only the latest state of the default production branch (`main`) is supported with security updates.

## Reporting a Vulnerability

If you discover a security issue, exposed secret, broken security header, or potential XSS/routing vulnerability:

1. **Do not** open a public GitHub issue containing sensitive details or exploit payloads.
2. Email **kcsanjeev2998@gmail.com** with:
   - A clear description of the issue and affected file or URL.
   - Steps to reproduce or proof-of-concept details.
   - Any suggested remediation if known.

I will review reports promptly and patch confirmed issues before public disclosure.

## Baseline Security Controls

- Static build with zero source maps emitted in `dist/`.
- Safe URI parameter decoding, input sanitization, and URL protocol validation (`https:` / `mailto:` / relative paths) in `src/utils/security.js`.
- Explicit `rel="noopener noreferrer"` on all external links opened in new tabs.
- Strict Cloudflare Pages HTTP security headers (`Content-Security-Policy`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`, `Strict-Transport-Security`) in `public/_headers`.
- Automated CI checks for ESLint, build integrity, asset/sitemap validation, and `npm audit`.
