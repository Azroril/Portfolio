# Production Deployment Checklist

Use this checklist before and immediately after publishing to GitHub and Cloudflare Pages.

---

## 1. Local Pre-Handoff Verification

- [x] Personal phone number removed from public source files (`src/data/portfolioData.js`, `src/App.jsx`)
- [x] `.gitignore` excludes `node_modules/`, `dist/`, `.env*`, keys, logs, and OS/IDE files
- [x] No `.env` files, API keys, private keys, or source maps exist in the workspace or `dist/`
- [x] `npm run lint` passes with 0 errors and 0 warnings
- [x] `npm run build` succeeds cleanly and generates `dist/404.html`, `dist/_headers`, and `dist/_redirects`
- [x] `npm test` (`scripts/verify.mjs`) passes all route, security, data, asset, and `sitemap.xml` checks
- [x] `npm audit` reports 0 vulnerabilities

---

## 2. GitHub Repository Hardening (Manual After Handoff)

- [ ] Initialize Git (`git init -b main`), inspect `git status`, and verify no ignored/sensitive files are staged
- [ ] Push to a public GitHub repository
- [ ] Enable **Dependabot alerts** and **Dependabot security updates**
- [ ] Enable **Secret scanning** and **Push protection**
- [ ] Enable **Branch protection** on `main` requiring CI checks (`ci.yml` and `codeql.yml`) to pass
- [ ] Confirm README screenshots (`docs/images/*.png`) render properly on GitHub

---

## 3. Cloudflare Pages & Custom Domain Setup (Manual)

- [ ] Replace `https://azroril.pages.dev` placeholder URLs in `index.html`, `public/robots.txt`, and `public/sitemap.xml` with your custom domain
- [ ] Configure Cloudflare Pages build command (`npm run build`) and output directory (`dist`)
- [ ] Confirm no unnecessary environment variables or secrets are configured in Cloudflare Pages
- [ ] Attach custom domain and verify DNS `CNAME` records
- [ ] Set Cloudflare SSL/TLS mode to **Full (strict)** and enable **Always Use HTTPS**

---

## 4. Post-Deployment Live Verification (Manual)

- [ ] Check `curl -I https://<your-domain>/` for `Content-Security-Policy`, `Strict-Transport-Security`, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, and `Referrer-Policy`
- [ ] Open browser DevTools Console and confirm 0 CSP errors, 0 failed network requests, and proper loading of Google Fonts (`Urbanist`) and WebGL canvas
- [ ] Test direct refresh on `/blog` and `/blog/wireshark-tcp-handshake-and-anomaly-inspection` (expect HTTP `200`)
- [ ] Test `/nonexistent-route` (expect HTTP `404` and branded 404 screen)
- [ ] Verify keyboard Tab navigation, Skip link, Certificate modal focus trap, and mobile layout on a physical phone
