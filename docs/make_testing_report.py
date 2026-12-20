"""Builds docs/bonus_testing.pdf from the real evidence files in docs/evidence/.
Re-run after changing tests:  python docs/make_testing_report.py
Set LIVE_URL (env) to print your deployed URL in the PDF."""
import os, re
from pathlib import Path
from reportlab.lib import colors
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, Preformatted, PageBreak

here = Path(__file__).parent
ev = here / 'evidence'
clean = lambda t: re.sub(r'\x1b\[[0-9;]*m', '', t).replace('/home/claude/flat', '.')
styles = getSampleStyleSheet()
mono = ParagraphStyle('mono', fontName='Courier', fontSize=6.6, leading=8)
live = os.environ.get('LIVE_URL', 'https://YOUR-GITHUB-USERNAME.github.io/YOUR-REPO-NAME/')
story = []
P = lambda t, s='BodyText': (story.append(Paragraph(t, styles[s])), story.append(Spacer(1, 6)))

def table(rows, widths, header=True):
    t = Table(rows, colWidths=widths, repeatRows=1)
    st = [('FONTSIZE', (0, 0), (-1, -1), 8), ('VALIGN', (0, 0), (-1, -1), 'TOP'),
          ('GRID', (0, 0), (-1, -1), 0.4, colors.HexColor('#A6BCC9')),
          ('ROWBACKGROUNDS', (0, 1), (-1, -1), [colors.HexColor('#FFF4EB'), colors.white])]
    if header: st += [('BACKGROUND', (0, 0), (-1, 0), colors.HexColor('#3E4B8E')), ('TEXTCOLOR', (0, 0), (-1, 0), colors.white)]
    t.setStyle(TableStyle(st)); story.append(t); story.append(Spacer(1, 10))

cell = lambda s: Paragraph(s, ParagraphStyle('c', fontSize=8, leading=10))

P('EventPulse | Testing and CI/CD evidence', 'Title')
P('SW302 · Phase 4 · Bonus Track 4 · Author: Sama (Dashboard and delivery)', 'Heading2')
P('<b>Live deployment URL:</b> ' + live)
P('<b>Repository workflows:</b> .github/workflows/ci.yml (lint, test, build on every push and pull request) and .github/workflows/deploy.yml (test, build, publish to GitHub Pages, verify the live site on every push to main).')

P('1. Automated tests', 'Heading2')
P('Tests use Vitest with React Testing Library and jsdom. They live in <font face="Courier">/tests</font> and import the real application code, so they exercise the shared state, the mock REST service and the Dashboard and Profile pages. The first events request is answered from the real seed file, so no network is needed.')
rows = [['Test file', 'Tests', 'What it proves']]
info = [('format.test.js', 5, 'Date, time, price and category helpers'),
        ('validators.test.js', 6, 'Form validation rules and first-error-wins'),
        ('dashboardStats.test.js', 7, 'Totals, monthly counts, spending, donut percentages and offsets'),
        ('eventsService.test.js', 6, 'Mock REST CRUD, 404 errors, loading failure'),
        ('EventsContext.test.jsx', 7, 'Shared state: save, attend and purchases, CRUD sync, error and retry'),
        ('useLocalStorage.test.jsx', 4, 'Persistence, updater functions, bad JSON, key switch'),
        ('Dashboard.test.jsx', 4, 'Loading, stats from shared state, 3 charts, empty and error states'),
        ('Profile.test.jsx', 4, 'Validation, save to state and storage, dark theme'),
        ('StatusMessage.test.jsx', 4, 'Shared loading/error UI and StatCard'),
        ('ProtectedRoute.test.jsx', 3, 'Guest redirect, signed-in access, login/register rules')]
for f, n, d in info: rows.append([f, str(n), cell(d)])
rows.append(['Total', '50', '10 files, all passing'])
table(rows, [140, 40, 330])

P('2. Passing evidence (npm test)', 'Heading2')
out = clean((ev / 'test-output.txt').read_text())
lines = [l for l in out.splitlines() if l.strip() and not re.search(r'^\s+(✓|×) .* > ', l)]
story.append(Preformatted('\n'.join(lines[-22:]), mono)); story.append(Spacer(1, 8))

P('3. Coverage (npm run test:coverage)', 'Heading2')
cov = clean((ev / 'coverage-output.txt').read_text())
i = cov.find('% Coverage report')
story.append(Preformatted(cov[i:], mono))
story.append(PageBreak())

P('4. Continuous integration', 'Heading2')
table([['Step', 'Command', 'Purpose'],
       ['Install', 'npm ci', 'Reproducible install from package-lock.json'],
       ['Lint', 'npm run lint', 'oxlint: React hooks rules'],
       ['Test', 'npm run test:coverage', 'Fails the build if any test fails'],
       ['Build', 'npm run build', 'Proves the production bundle compiles'],
       ['Artifacts', 'upload-artifact', 'Coverage report and frontend/dist kept with each run']],
      [70, 130, 310])

P('5. Hosting and deployment verification', 'Heading2')
P('The app is a static single-page app hosted on GitHub Pages. The build uses <font face="Courier">VITE_BASE=/&lt;repo&gt;/</font> so assets and routes work under the repository path, and <font face="Courier">404.html</font> is a copy of index.html so deep links such as /dashboard work on refresh. After publishing, <font face="Courier">deployment/verify-deployment.mjs</font> checks the home page, the published events.json, the favicon and a deep link, and fails the workflow if any check fails.')
P('Local run of the same checker against the production build (npm run preview):')
story.append(Preformatted(clean((ev / 'local-deployment-check.txt').read_text()).strip(), mono)); story.append(Spacer(1, 10))

P('6. Screenshots to attach after the first push', 'Heading2')
table([['Evidence', 'Where to capture it'],
       ['Green CI run', 'GitHub repository > Actions > CI > latest run'],
       ['Green Deploy run with verify job', 'Actions > Deploy to GitHub Pages > latest run'],
       ['Live site', 'The live URL above, open on /dashboard']],
      [170, 340])
P('How to reproduce: <font face="Courier">npm install</font>, <font face="Courier">npm test</font>, <font face="Courier">npm run test:coverage</font>, <font face="Courier">npm run verify:deployment -- &lt;live-url&gt;</font>.')

SimpleDocTemplate(str(here / 'bonus_testing.pdf'), title='EventPulse testing and CI/CD evidence', pagesize=(595, 842),
                  leftMargin=40, rightMargin=40, topMargin=40, bottomMargin=40).build(story)
