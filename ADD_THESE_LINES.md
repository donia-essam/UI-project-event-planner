# Small shared-file changes (do these once, by hand)

I did not overwrite any teammate file. Two shared config files need a few lines. Nothing else changes.

## 1. package.json  (scripts + test tools)

Run this in the repo root:

```bash
npm install -D vitest@^3.2.4 @vitest/coverage-v8@^3.2.4 jsdom@^26.1.0 @testing-library/react@^16.3.0 @testing-library/user-event@^14.6.1 @testing-library/jest-dom@^6.6.3
```

Then add these three lines inside `"scripts"` in package.json:

```json
"test": "vitest run",
"test:coverage": "vitest run --coverage",
"verify:deployment": "node deployment/verify-deployment.mjs"
```

Commit the updated `package.json` and `package-lock.json` (CI uses `npm ci`).

## 2. .gitignore  (add one line)

```
coverage
```

## 3. README.md  (paste at the very top)

Paste this table at the top of the root README (merge it with your teammates' Track rows, one row per track),
then replace the URL after your first deploy:

| Track | Implementation | How to review |
| --- | --- | --- |
| 4 · Testing and CI/CD | `tests/*.test.js(x)` (10 files, 50 tests), `vitest.config.js`, `.github/workflows/ci.yml`, `.github/workflows/deploy.yml`, `deployment/verify-deployment.mjs`, `docs/bonus_testing.pdf` | `npm install`, then `npm test` (50 pass) and `npm run test:coverage`. See the Actions tab for green CI and Deploy runs. Open the live URL and run `npm run verify:deployment -- <live-url>`. |

**Live deployment URL:** https://YOUR-GITHUB-USERNAME.github.io/YOUR-REPO-NAME/
