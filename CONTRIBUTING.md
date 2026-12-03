# Contributing Guide

Thank you for reviewing or contributing improvements to the **Azroril** portfolio repository.

## Local Setup

1. Ensure Node.js `>= 20` and npm `>= 10` are installed.
2. Install exact lockfile dependencies:
   ```bash
   npm ci
   ```
3. Start the development server:
   ```bash
   npm run dev
   ```

## Workflow & Standards

1. Create a feature or fix branch from `main` (never commit directly to `main` once branch protection is enabled).
2. Keep changes focused and preserve existing UI design, responsiveness, and accessibility.
3. Never commit secrets, `.env` files, personal credentials, or generated `node_modules/` / `dist/` directories.
4. Run all local verification checks before opening a pull request:
   ```bash
   npm run lint
   npm run build
   npm test
   npm audit --audit-level=moderate
   ```

## Pull Request Checklist

- [ ] ESLint passes (`npm run lint`) with zero warnings or errors.
- [ ] Production build (`npm run build`) and verification tests (`npm test`) pass.
- [ ] External links use `rel="noopener noreferrer"` and safe URLs (`https://` or `mailto:`).
- [ ] New assets are optimized and referenced cleanly in `public/` or `src/`.
