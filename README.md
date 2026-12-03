# Azroril — Sanjeev Khatri Portfolio

Interactive personal portfolio for **Sanjeev Khatri (`Azroril`)**, a B.Sc. IT (Core) student at Lord Buddha Education Foundation (LBEF) focused on web development, Python programming, Windows Server & Linux administration, networking, and cybersecurity.

> **Live Demo (Placeholder):** `https://azroril.pages.dev` *(Update canonical, Open Graph, `robots.txt`, and `sitemap.xml` URLs once your custom domain is attached on Cloudflare Pages.)*

---

## Screenshots

### Desktop Hero & 3D Interactive Stage
![Azroril Portfolio Desktop Hero](docs/images/home-hero.png)

### Projects & Practical Labs
| Projects Showcase | Practical Lab Experience |
| :--- | :--- |
| ![Projects Section](docs/images/projects-section.png) | ![Practical Labs Section](docs/images/labs-section.png) |

### Verified Certificates & Cybersecurity Blog
| Certifications Grid | Cybersecurity & Networking Blog |
| :--- | :--- |
| ![Certificates Section](docs/images/certificates-section.png) | ![Cybersecurity and Networking Blog](docs/images/blog-page.png) |

### Responsive Mobile View
![Mobile Hero Layout](docs/images/mobile-hero.png)

---

## Key Features

- **Interactive 3D Stage (`ThreeStage`):** Procedural Three.js stylized 3D hand surrounded by 9 orbiting glass skill cards (`01`–`09`). On the hero screen, hold-click and drag to rotate the ring and hand; hover or click any card to inspect its discipline directly on the 3D card surface.
- **Scroll-Driven Technical Skills (`#services`):** Nine core domains covering Web Design (`HTML/CSS/JS`), Python, Git/GitHub, Windows Server & AD DS, Linux & Web Services, Networking & Routing, Security & Forensics, Virtualization, and Ops/Teamwork.
- **Projects Showcase (`#work`):** Interactive switcher with rolling odometer metrics and repository links (*Delicious Restaurant Management System*, *Project-PYP*, *Website Design Assignments*, and *Enterprise Multi-Branch Network Design*).
- **Practical Lab Experience (`#process`):** Interactive numbered lab breakdown covering AD DS/RODC, Linux Apache/FTP/Firewall, Cisco Packet Tracer subnetting, and Wireshark/Autopsy forensics.
- **Verified Certifications & In-Page Certificate Viewer (`#plans`):** 10 verified credentials with full-resolution previews inside an accessible modal (`Esc` / `ArrowLeft` / `ArrowRight` keyboard navigation, focus trapping, and official verification links).
- **Cybersecurity & Networking Blog (`/blog` & `/blog/:slug`):** Filterable and searchable lab write-ups covering Wireshark packet inspection, IPv4 subnetting, AD DS/RODC hardening, Linux firewalling, and Autopsy digital forensics.
- **Custom 404 Route (`/404` & unmatched paths):** Branded 404 view paired with `dist/404.html` and dynamic `noindex` metadata so nonexistent URLs are not indexed.
- **Accessibility & Security Hardening:** Skip-to-content link, `:focus-visible` outlines, `prefers-reduced-motion` support, input sanitization, safe URL validation, and Cloudflare Pages `_headers` / `_redirects` configuration.

---

## Technology Stack

- **Framework:** React `^19.0.0`, React DOM `^19.0.0`
- **Build Tool:** Vite `^6.2.0`, `@vitejs/plugin-react` `^4.3.4`
- **3D & Motion:** Three.js `^0.175.0`, Lenis `^1.1.20`
- **Code Quality & Verification:** ESLint `^10.x`, `@eslint/js`, `eslint-plugin-react-hooks`, Node verification script (`scripts/verify.mjs`)
- **Hosting Target:** Cloudflare Pages (static `dist/` bundle)

---

## Project Structure

```text
.
├── .github/
│   ├── dependabot.yml              # Weekly npm & GitHub Actions dependency updates
│   └── workflows/
│       ├── ci.yml                  # Lint, build, verification tests, and npm audit
│       └── codeql.yml              # GitHub CodeQL JavaScript static analysis
├── docs/
│   └── images/                     # Portfolio screenshots referenced in README
├── public/
│   ├── _headers                    # Cloudflare Pages CSP, HSTS, and security/cache headers
│   ├── _redirects                  # SPA rewrites for /blog and /blog/*
│   ├── azroril-logo.png            # Optimized brand emblem
│   ├── certificates/               # 10 verified certificate PNG previews
│   ├── favicon.png                 # Browser tab icon
│   ├── manifest.webmanifest        # Web app manifest
│   ├── robots.txt                  # Crawler rules & sitemap pointer
│   └── sitemap.xml                 # Sitemap for home and blog articles
├── scripts/
│   └── verify.mjs                  # Route, security, data, sitemap, and asset checks
├── src/
│   ├── components/
│   │   ├── BlogPage.jsx
│   │   ├── CertificateModal.jsx
│   │   ├── Glyph.jsx
│   │   ├── KineticText.jsx
│   │   ├── NotFoundPage.jsx
│   │   ├── Roller.jsx
│   │   └── ThreeStage.jsx
│   ├── data/
│   │   ├── blogData.js
│   │   └── portfolioData.js
│   ├── styles/
│   │   └── main.css
│   ├── utils/
│   │   └── security.js             # Safe route decoding, input sanitization, URL allowlist
│   ├── App.jsx
│   └── main.jsx
├── .gitignore
├── CONTRIBUTING.md
├── DEPLOYMENT.md
├── DEPLOYMENT_CHECKLIST.md
├── eslint.config.js
├── index.html
├── package-lock.json
├── package.json
├── SECURITY.md
├── SECURITY_AUDIT.md
└── vite.config.js
```

---

## Installation & Local Development

### Prerequisites
- Node.js `>= 20` (verified on Node `v24.18.0`)
- npm `>= 10` (verified on npm `11.16.0`)

### Setup
```bash
npm ci
```

### Development Commands
```bash
# Start local Vite development server
npm run dev

# Run ESLint across src/ and scripts/
npm run lint

# Run automated routing, security, data, and sitemap checks
npm test

# Build optimized production output into dist/
npm run build

# Preview the production dist/ build locally
npm run preview
```

---

## Deployment Overview

This site builds to static files in `dist/` and is configured for **Cloudflare Pages**:
- **Build command:** `npm run build`
- **Build output directory:** `dist`
- **Security headers & SPA routing:** Automatically picked up from `public/_headers`, `public/_redirects`, and generated `dist/404.html`.

See [DEPLOYMENT.md](DEPLOYMENT.md) and [DEPLOYMENT_CHECKLIST.md](DEPLOYMENT_CHECKLIST.md) for complete DNS, custom domain, and post-deploy verification instructions.

---

## Acknowledgements & License

- **Visual Inspiration:** Inspired by minimalist dark 3D glass studio aesthetics, implemented cleanly from scratch using procedural Three.js geometry and React.
- **Typography:** [Urbanist](https://fonts.google.com/specimen/Urbanist) via Google Fonts.
- **Rights:** All rights reserved © 2026 Sanjeev Khatri (`Azroril`). No open-source license is granted unless explicitly added later.
