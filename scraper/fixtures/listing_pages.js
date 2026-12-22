/**
 * WHERE WAS EACH ROW SEEN — asked of the REAL scrapeVenue, over pages she
 * saved from her own browser. No network: every other request is refused and
 * every listing page not saved is answered with a blank page.
 *
 * WHY. The 13 Sep sweep's notes named pages a show was never on — a promo
 * card in the site's menu, read as a listing on every page — and named one
 * page two or three times. Unit fixtures can ask the note-writing rules; only
 * real pages can show which LINKS a recipe reads.
 *
 * Checks, per venue:
 *   - no row records a page twice
 *   - no row is listed on an archive year before the year it opened (qc.js)
 *   - the named promo victims are listed only where the page really lists them
 *   - Tate's whole list is read, and a list short of the page's own total is reported
 *
 *   node scraper/fixtures/listing_pages.js
 */
'use strict';
require('../test_proofs.js').requireProven(__filename);   // not used until proven at this version (scraper/test_proofs.js)
const path = require('path');
const S = require('../sweep_prototype.js');
S.useFixtureWaits(); // saved pages: nothing can arrive late — see PAUSES THAT ONLY A LIVE PAGE CAN USE
const QC = require('../qc.js');
const { chromium } = require('playwright');

const DOCS = path.join(__dirname, '..', '..', 'docs');

const CASES = [
  {
    venue: 'artic',
    // Three of its pages; Mary Cassatt sits in the menu's promo card on all
    // three and in the listing only on the current page.
    pages: {
      'https://www.artic.edu/exhibitions':                   'artic_pages/exhibitions_current.mhtml',
      'https://www.artic.edu/exhibitions/upcoming':          'artic_pages/exhibitions_upcoming.mhtml',
      'https://www.artic.edu/exhibitions/history?year=2024': 'artic_pages/exhibition_history_2024.mhtml',
    },
    only: [['/mary-cassatt-after-impressionism', ['current']]],
  },
  {
    venue: 'louvre',
    // Primeval Waters is on the 2025 archive only as the menu's promo card.
    pages: {
      'https://www.louvre.fr/en/exhibitions-and-events/past-exhibitions?date=2025': 'title_case_pages/louvre_past_2025.mhtml',
    },
    absent: ['/primeval-waters'],
  },
  {
    venue: 'tate-modern',
    // Frida is linked three times on this page — search promo, featured
    // strip, results grid. On ONE page that cannot misfire, so this proves
    // only that reading the grid alone loses nothing: all 13 shows. The
    // misfires came from the "recently opened" page, no longer fetched.
    pages: {
      'https://www.tate.org.uk/whats-on?date_range=from_now&gallery_group=tate-modern&event_type=exhibition':
        'title_case_pages/tate_modern_from_now.mhtml',
    },
    count: 13,
  },
  {
    venue: 'frick',
    // The current page closes with its own "Past" section: the three latest
    // closed shows. Their home is the past page.
    pages: {
      'https://www.frick.org/exhibitions':      'listing_pages/frick_current.mhtml',
      'https://www.frick.org/exhibitions/past': 'listing_pages/frick_past.mhtml',
    },
    only: [['/exhibitions/gainsborough', ['past']], ['/exhibitions/siena', ['current/upcoming']]],
  },
  {
    venue: 'wallace',
    // The header menu names three past shows on every page; the current page
    // ends with a "Discover more" promo.
    pages: {
      'https://www.wallacecollection.org/whats-on/exhibitions-displays/': 'listing_pages/wallace_current.mhtml',
      'https://www.wallacecollection.org/explore/past-exhibitions/':      'listing_pages/wallace_past.mhtml',
    },
    only: [['/grayson-perry-delusions-of-grandeur/', ['past']], ['/ranjit-singh-sikh-warrior-king/', ['past']],
           ['/winston-churchill-the-painter/', ['current/upcoming']]],
  },
  {
    venue: 'brera',
    // NOT a misfire: its archive genuinely lists the shows still running, in
    // the same grid as the rest. Each card links twice — picture and title.
    pages: {
      'https://pinacotecabrera.org/en/exhibitions-and-events/exhibitions/?current_page=1&date=in-progress': 'listing_pages/brera_current.mhtml',
      'https://pinacotecabrera.org/en/exhibitions-and-events/exhibitions/?current_page=1&date=archive':     'listing_pages/brera_archive.mhtml',
    },
    only: [['/beauty-and-the-ideal/', ['current', 'past']]],
  },
];

// Tate's list opens on 6 cards and its own "more" link leads to all of it (22 Dec 2026). The past
// address carries today's date, so it is built the way the sweep builds it.
{
  const T = 'https://www.tate.org.uk';
  const past = T + S.listingPages(S.VENUES['tate-britain']).find(p => /date_range=custom/.test(p.path)).path;
  // Written out, not built by the scraper's own function: the addresses Tate's links lead to.
  // The past one carries the day its first page was saved.
  const pastWhole = `${T}/whats-on?view=everything&date_a=2024-07-01&date_b=2026-12-22&date_range=custom&event_type=exhibition&gallery_group=tate-britain&more=tate-britain.50`;
  const now = `${T}/whats-on?date_range=from_now&gallery_group=tate-modern&event_type=exhibition`;
  const nowWhole = `${T}/whats-on?view=everything&date_range=from_now&event_type=exhibition&gallery_group=tate-modern&more=tate-modern.50`;
  CASES.push({
    venue: 'tate-britain',
    pages: { [past]: 'tate_pages/tate_britain_past_first.html', [pastWhole]: 'tate_pages/tate_britain_past_whole.html' },
    only: [['/whats-on/tate-britain/whistler', ['past and current']]],
    // The Commission is out by name (her decision); its name now sits above the heading, as "Art Now" does.
    absent: ['/zineb-sedira', '/alvaro-barrington', '/turner-prize-2024'],
    names: [['/steph-huang', 'Art Now: Steph Huang'], ['/whistler', 'James McNeill Whistler']],
    short: ['past and current', false],
  }, {
    venue: 'tate-modern', name: 'tate-modern-whole',
    pages: { [now]: 'tate_pages/tate_modern_list_first.html', [nowWhole]: 'tate_pages/tate_modern_list_whole.html' },
    count: 13,
    short: ['current/upcoming', false],
  }, {
    // The whole list answered with the first 6 again: reported, never taken as complete.
    venue: 'tate-modern', name: 'tate-modern-short',
    pages: { [now]: 'tate_pages/tate_modern_list_first.html', [nowWhole]: 'tate_pages/tate_modern_list_first.html' },
    short: ['current/upcoming', true],
  });
}

let pass = 0, fail = 0;
const ok = (cond, name, detail) => {
  if (cond) { pass++; console.log(`PASS  ${name}`); }
  else { fail++; console.log(`FAIL  ${name}${detail ? ' — ' + detail : ''}`); }
};

(async () => {
  const browser = await chromium.launch({ executablePath: S.resolveChromium(), headless: true });
  try {
    const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
    // A page saved as plain HTML is served at its own address, so its links resolve as live; nothing else leaves.
    let served = {};
    await context.route(u => u.protocol !== 'file:' && u.protocol !== 'about:', r => served[r.request().url()]
      ? r.fulfill({ path: path.join(DOCS, served[r.request().url()]), contentType: 'text/html; charset=utf-8' }).catch(() => {})
      : r.abort().catch(() => {}));
    const page = await context.newPage();
    const goto = page.goto.bind(page);

    for (const c of CASES) {
      S.SHORT_LISTS.length = 0;
      served = Object.fromEntries(Object.entries(c.pages).filter(([, f]) => /\.html$/.test(f)));
      page.goto = (url, o) => served[url] ? goto(url, { ...o, waitUntil: 'load' })
        : c.pages[url] ? goto('file://' + path.join(DOCS, c.pages[url]), { ...o, waitUntil: 'load' })
        : goto('about:blank');

      const log = console.log; console.log = () => {};
      let rows;
      try { rows = await S.scrapeVenue(page, c.venue, { listingOnly: true }); }
      finally { console.log = log; }
      rows = rows.filter(r => !r.title.startsWith('['));
      const pagesOf = r => r._pages.slice();
      const find = end => rows.find(r => r.url.endsWith(end));

      ok(rows.length > 0, `LP-${c.name || c.venue}-read: the saved pages yield rows`, `${rows.length} rows`);
      if (c.count) ok(rows.length === c.count, `LP-${c.name || c.venue}-count: the listing area alone still yields all ${c.count} shows`, `${rows.length} rows`);

      const twice = rows.filter(r => new Set(r._pages).size !== r._pages.length);
      ok(twice.length === 0, `LP-${c.name || c.venue}-once: no row records a page twice (${rows.length} rows)`,
        twice.map(r => `${r.title}: ${r._pages.join(', ')}`).slice(0, 3).join(' | '));

      for (const [end, want] of c.only || []) {
        const r = find(end);
        ok(r && JSON.stringify(pagesOf(r)) === JSON.stringify(want),
          `LP-${c.name || c.venue}-only: ${end} is listed on ${want.join(', ')} and nowhere else`,
          r ? `got ${pagesOf(r).join(', ')}` : 'row missing');
      }
      if (c.short) {
        const [ctx, want] = c.short;
        const got = S.SHORT_LISTS.filter(x => x.venue === c.venue && x.page === ctx);
        ok((got.length > 0) === want, `LP-${c.name || c.venue}-total: a list ${want ? 'short of' : 'matching'} the page's own total is ${want ? 'reported' : 'not reported'}`,
          got.map(x => x.short).join(' | '));
      }
      for (const [end, name] of c.names || []) {
        const r = find(end);
        ok(r && r.title === name, `LP-${c.name || c.venue}-name: ${end} is named "${name}"`, r ? r.title : 'row missing');
      }
      for (const end of c.absent || []) {
        ok(!find(end), `LP-${c.name || c.venue}-absent: ${end} is not read from a page it is only promoted on, or is left out by rule`);
      }

      // The finished notes, through the same writer the CSV uses, then qc.
      S.finishNotes(rows);
      const early = QC.impossibleListings(rows);
      ok(early.length === 0, `LP-${c.name || c.venue}-qc: no row listed on an archive year before it opened`,
        early.map(x => `${x.title}: ${x.pages.join(', ')}`).join(' | '));
    }

    // The run's report names a short list, read from the run's own log (sweep_diff.js).
    {
      const D = require('../sweep_diff.js');
      const dir = require('fs').mkdtempSync(path.join(require('os').tmpdir(), 'cw-short-'));
      require('fs').writeFileSync(path.join(dir, 'log_x.txt'), '[2026-12-22T00:00:00.000Z] [tate-modern]   LIST SHORT current/upcoming: the page says 26, 6 reached\n');
      const lines = [];
      D.report({ run: 'x', venues: [D.diffVenue('tate-modern', [], null, D.readLogs(dir))] }, l => lines.push(l));
      require('fs').rmSync(dir, { recursive: true, force: true });
      ok(lines.some(l => /tate-modern.*LIST SHORT.*the page says 26, 6 reached/.test(l)), 'LP-report: a short list is named in the run\'s report');
    }
  } finally {
    await browser.close();
  }
  console.log(`\nlisting_pages: ${pass} passed, ${fail} failed`);
  process.exitCode = fail ? 1 : 0;
})().catch(e => { console.log('FAIL  listing_pages crashed — ' + e.message); process.exitCode = 1; });
