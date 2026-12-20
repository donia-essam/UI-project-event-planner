from pathlib import Path
from reportlab.lib import colors
from reportlab.lib.styles import getSampleStyleSheet
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle

styles = getSampleStyleSheet()
doc = SimpleDocTemplate(str(Path(__file__).with_name('bonus_performance.pdf')), title='EventPulse performance comparison')
story = []
def paragraph(text, style='BodyText'):
    story.append(Paragraph(text, styles[style]))
    story.append(Spacer(1, 8))

paragraph('EventPulse | Performance comparison', 'Title')
paragraph('SW302 · Track 1 · Route code splitting', 'Heading2')
paragraph('Measured using npm run build with Vite 8.4.1. The first build used static page imports. The second used React.lazy and Suspense for page routes. Both builds used the same application data service and styles.')
table = Table([
    ['Entry JavaScript', 'Before', 'After'],
    ['Uncompressed', '363.72 kB', '275.00 kB'],
    ['Gzip', '107.17 kB', '87.68 kB'],
], colWidths=[180, 130, 130])
table.setStyle(TableStyle([
    ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor('#3e4b8e')),
    ('TEXTCOLOR', (0, 0), (-1, 0), colors.white),
    ('ROWBACKGROUNDS', (0, 1), (-1, -1), [colors.HexColor('#f6e0b6'), colors.white]),
    ('BOTTOMPADDING', (0, 0), (-1, -1), 10),
    ('TOPPADDING', (0, 0), (-1, -1), 10),
]))
story.append(table)
story.append(Spacer(1, 16))
paragraph('The entry file shrank by 88.72 kB (24.4%) before compression and 19.49 kB (18.2%) with gzip. Page chunks are downloaded as needed. These figures exclude separately loaded chunks, including the home page, and do not measure total transfer or runtime speed.')
paragraph('After the comparison, the mock REST adapter was expanded. The final build produced a 275.79 kB entry file (87.99 kB gzip). The table records the earlier controlled comparison.')
paragraph('Implementation', 'Heading2')
paragraph('App.jsx loads pages on demand. EventCard.jsx uses React.memo, and Explore.jsx memoizes its action handler and filtering calculations. Itinerary.jsx indexes events by ID when joining the plan with event details.')
paragraph('Review steps', 'Heading2')
paragraph('Run npm install, then npm run build. Inspect the index JavaScript file and the separate Home, Explore, EventDetail and Itinerary chunks in dist/assets. Run npm run dev and navigate between pages to demonstrate on demand loading. Use React DevTools Profiler to collect render screenshots for the lab evidence.')
story.append(Spacer(1, 16))
paragraph('Lighthouse desktop comparison', 'Heading2')
paragraph('Both reports used Lighthouse 13.6.0 with desktop emulation and custom throttling. The baseline used static page imports through vite.baseline.config.js. Both runs reported extension and stored data warnings, so results may vary.')
comparison = Table([
    ['Metric', 'Static imports', 'Lazy routes'],
    ['Performance', '86', '96'],
    ['FCP / LCP', '0.6 s / 0.9 s', '0.4 s / 0.8 s'],
    ['Blocking time', '0 ms', '160 ms'],
    ['Layout shift', '0.246', '0'],
    ['Speed Index', '0.6 s', '0.8 s'],
], colWidths=[180, 130, 130])
comparison.setStyle(TableStyle([
    ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor('#3e4b8e')),
    ('TEXTCOLOR', (0, 0), (-1, 0), colors.white),
    ('ROWBACKGROUNDS', (0, 1), (-1, -1), [colors.HexColor('#f6e0b6'), colors.white]),
]))
story.append(comparison)
story.append(Spacer(1, 8))
paragraph('These are single runs. The score improved, while blocking time and Speed Index increased. Layout shift also changed. Repeat with extensions disabled for a more reliable comparison.')
doc.build(story)
