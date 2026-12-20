# Upload your part to GitHub (step by step)

Your teammates' repo already exists, so you add your work on your own branch and open a pull request.

## A. Get the team repo
```bash
git clone https://github.com/TEAM-OWNER/REPO-NAME.git
cd REPO-NAME
git checkout -b sama/phase4-dashboard-delivery
```
(If you were not given access yet, ask the owner to add you under Settings > Collaborators.)

## B. Copy your files in
Unzip `sama-part.zip`. Copy everything inside it into the repo root, **merging folders** (say "Merge" if asked).
It only adds new files, plus replaces `src/pages/Dashboard.jsx` and `src/pages/Profile.jsx`, which are your pages.
Do not copy over anything else.

## C. Do the 3 small shared edits
Follow `ADD_THESE_LINES.md` (package.json scripts and test tools, one .gitignore line, the README table).

## D. Check it works before pushing
```bash
npm install
npm test            # expect 10 files, 50 tests passing
npm run build
```

## E. Commit and push
```bash
git add .
git commit -m "Phase 4 (Sama): dashboard, profile, charts, tests, CI/CD, deployment"
git push -u origin sama/phase4-dashboard-delivery
```

## F. Open a pull request
On GitHub click **Compare & pull request**, base `main`, ask a teammate to review, wait for the green CI check, then **Merge**.

## G. Turn on hosting (once, by the repo owner)
Repo **Settings > Pages > Source: GitHub Actions**. After the merge to `main`, the "Deploy to GitHub Pages" run publishes the site and its `verify` job checks it. If that run failed only because Pages was not on yet, open **Actions > Deploy to GitHub Pages > Re-run all jobs**.

Live URL: `https://OWNER.github.io/REPO-NAME/` (put it in the README table).

## H. Evidence for the report
Screenshot the green CI run, the green Deploy run and the live site on /dashboard. Regenerate the PDF with your URL:
```bash
LIVE_URL=https://OWNER.github.io/REPO-NAME/ python docs/make_testing_report.py
```
(needs `pip install reportlab`; otherwise just edit the URL line of the existing PDF's source and re-run later.)

## If the team moves the app into /frontend
Change `APP_DIR` in `vitest.config.js` to `'frontend/src'` and `'../public'` to `'../frontend/public'` in `tests/setup.js`. Update the paths in the workflows (`dist` to `frontend/dist`, and the file paths in `deployment/prepare-subpath.mjs`).
