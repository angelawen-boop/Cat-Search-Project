/**
 * THE 27 NOV HOME RUN'S FAULTS (MENIL, CINCINNATI), ON PAGES THAT RUN KEPT AND HER SAVED SPECIAL FEATURES PAGE;
 * AND THE DEC CONTAINER RUN'S FAULTS (RIJKSMUSEUM, UFFIZI, CAPODIMONTE, LOUVRE, QC'S BACKWARDS DATES).
 *
 * Each venue's REAL recipe goes to the REAL listing reader or getCuratorialText; no network.
 *
 *   Menil — the text stops at the page's "Support" heading (funders, news-release teasers); no curator credit
 *     (docs/menil_pages/).
 *   Cincinnati — no "Curated by …" paragraph, no "…is made possible by…" sponsor line (docs/cincinnati_pages/).
 *   Cincinnati — special features are never rows (her decision): the names on its Special Features page are
 *     kept, and a kept name is dropped from any listing; a show the museum lists as an exhibition stays.
 *   Rijksmuseum — the six-monthly displays and Operation Night Watch are never rows, its exhibitions stay
 *     (her decision; docs/rijks_pages/now_on_view_dec.html).
 *   Uffizi, Capodimonte — four rows that are not shows, by name (her decision).
 *   Louvre — its past shows at their new address; the pages it turned away asked for once more at the end of
 *     the run, the rest never (docs/listing_pages/louvre_past_2026-12.html).
 *   QC — a show that opens after it closes is always named.
 *
 *   node scraper/fixtures/sweep_nov27_pages.js     (proof: build/proofs/sweep_nov27_pages.proof.js)
 */
'use strict';
require('../test_proofs.js').requireProven(__filename);   // not used until proven at this version (scraper/test_proofs.js)
const fs = require('fs');
const os = require('os');
const path = require('path');
const S = require('../sweep_prototype.js');
S.useFixtureWaits();
const { chromium } = require('playwright');

const DOCS = path.join(__dirname, '..', '..', 'docs');
let failures = 0;
const check = (name, ok, got) => {
  if (ok) console.log('PASS  ' + name);
  else { failures++; console.log('FAIL  ' + name + (got !== undefined ? ' — got: ' + String(got).slice(0, 400) : '')); }
};

const CAM = 'https://www.cincinnatiartmuseum.org/art/exhibitions';
const SAVED = {
  [CAM + '/special-features/']: 'cincinnati_pages/special_features.html',
  [CAM + '/']: 'cincinnati_pages/current.html',
  [CAM + '/upcoming-exhibitions/']: 'cincinnati_pages/upcoming.html',
  [CAM + '/exhibition-archive/']: 'cincinnati_pages/archive_index.html',
  // Its 2024 page holds Modern and Contemporary Craft's last run, at an archive address.
  [CAM + '/exhibition-archive/2024/']: 'cincinnati_pages/archive_2024.html',
};

(async () => {
  const browser = await chromium.launch({ executablePath: S.resolveChromium() });
  try {
    const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
    await context.route(u => u.protocol !== 'file:' && u.protocol !== 'about:', r => r.abort().catch(() => {}));
    const page = await context.newPage();
    const goto = page.goto.bind(page);

    // A saved page is served at the address the recipe asks for; any other address is refused.
    const listing = async (venue, pages) => {
      for (const [url, file] of Object.entries(pages)) {
        const body = fs.readFileSync(path.join(DOCS, file), 'utf8');
        await page.route(url, r => r.fulfill({ status: 200, contentType: 'text/html; charset=utf-8', body }).catch(() => {}));
      }
      page.goto = (url, o) => pages[url] ? goto(url, { ...o, waitUntil: 'load' }) : goto('about:blank');
      const log = console.log; console.log = () => {};
      try { return (await S.scrapeVenue(page, venue, { listingOnly: true })).filter(r => !r.title.startsWith('[')); }
      finally { console.log = log; page.goto = goto; await page.unrouteAll().catch(() => {}); }
    };
    const read = async (file, venue) => {
      const v = S.VENUES[venue];
      await page.setContent(fs.readFileSync(path.join(DOCS, file), 'utf8'));
      const t = await S.getCuratorialText(page, v.description, v.noise, v.noiseExempt, v.creditPara, v.keepBold, v.dropSentence, v.descriptionSkip, v.descriptionUntil);
      return typeof t === 'string' ? t : String((t && t.text) || '');
    };

    // Text: [id, page, venue, what, junk that must be gone, the show's own text that must stay].
    const text = [
      ['N27-01', 'menil_pages/macagy.html', 'menil', 'Menil — no funder list (MacAgy)', /Houston Arts Alliance|Underwriting|generously|Weiner/, /care to listen\.”$/],
      ['N27-02', 'menil_pages/terry_winters.html', 'menil', 'Menil — no curator credit or news-release teaser (Terry Winters)', /curated by|Two gifts to the museum|generously/i, /with a sense of life\.$/],
      ['N27-03', 'menil_pages/kallat.html', 'menil', 'Menil — no curator credit where more paragraphs follow (Kallat)', /curated by|generously/i, /Project A119/],
      ['N27-04', 'cincinnati_pages/show_archive_longing.html', 'cincinnati', 'Cincinnati — no "Curated by" paragraph (Longing)', /Curated by|Ainsley/, /connect with art\.$/],
      ['N27-05', 'cincinnati_pages/show_archive_kudita.html', 'cincinnati', 'Cincinnati — no sponsor line (Tamary Kudita)', /made possible|Plutzik|VISU/, /giving everyday Zimbabweans their due\.$/],
    ];
    for (const [id, file, venue, what, bad, good] of text) {
      const t = await read(file, venue);
      check(`${id}: ${what}`, !bad.test(t) && good.test(t) && t.length > 200, t.slice(-300));
    }

    // Special features: a scratch list, empty at the start.
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'cw-n27-'));
    S.useNotShowsDirForFixtures(dir);
    {
      const rows = await listing('cincinnati', SAVED);
      const kept = S.readNotShows('cincinnati').names.map(n => n.title);
      check('N27-06: Cincinnati — the names on its Special Features page are kept',
        kept.length === 4 && kept.includes('Daumier: Political and Social Caricature, 1830–1872') && kept.includes('Modern and Contemporary Craft'), kept.join(' | '));
      const titles = rows.map(r => r.title);
      check('N27-07: Cincinnati — a special feature filed in the archive is dropped, by name, at a new address',
        !titles.includes('Modern and Contemporary Craft') && titles.includes('Discovering Ansel Adams'), titles.join(' | '));
      check('N27-08: Cincinnati — its exhibitions stay (current, upcoming, archive)',
        ['Nancy Rexroth: Secrets of My Power', 'Yayoi Kusama: All the Eternal Love I Have for the Pumpkins', 'Think Big: Large-Scale Works from the Contemporary Collection', 'Elizabeth Hawes: Radical American Fashion']
          .every(t => titles.includes(t)), titles.join(' | '));
      check('N27-09: Cincinnati — the Special Features page itself gives no row', !rows.some(r => /\/special-features\//.test(r.url)), rows.map(r => r.url).join(' '));
    }
    {
      // A name kept by an earlier sweep still drops the show when the page is not read.
      S.rememberNotShows('cincinnati', ['Fine Lines: Contemporary Japanese Ceramics']);
      const { [CAM + '/special-features/']: _, ...withoutIt } = SAVED;
      const rows = await listing('cincinnati', withoutIt);
      const titles = rows.map(r => r.title);
      check('N27-10: Cincinnati — a name kept earlier is dropped with its page unread',
        !titles.includes('Fine Lines: Contemporary Japanese Ceramics') && !titles.includes('Modern and Contemporary Craft') && titles.includes('Longing: Painting from the Pahari Kingdoms of the Northwest Himalayas'), titles.join(' | '));
    }
    fs.rmSync(dir, { recursive: true, force: true });

    {
      const rows = await listing('rijks', { 'https://www.rijksmuseum.nl/en/whats-on/exhibitions/now-on-view': 'rijks_pages/now_on_view_dec.html' });
      const urls = rows.map(r => r.url), has = end => urls.some(u => u.endsWith(end));
      check('N27-11: Rijksmuseum — the 20th-century galleries are dropped', rows.length > 0 && !has('/new-displays-in-the-20th-century-galleries'), urls.join(' '));
      check('N27-12: Rijksmuseum — the print cabinets are dropped at their Dutch address', rows.length > 0 && !has('/in-de-prentenkabinetten-van-het-rijksmuseum'), urls.join(' '));
      check('N27-13: Rijksmuseum — Operation Night Watch is dropped', rows.length > 0 && !has('/operation-night-watch'), urls.join(' '));
      const shows = ['draw', 'forever-for-everyone', 'netherlands-layered-lands', 'rembrandt-and-titus-father-and-son', 'willem-de-kooning-at-work', 'worn', 'document-netherlands-new-energy'];
      check('N27-14: Rijksmuseum — its exhibitions stay', shows.every(s => has('/' + s)), urls.join(' '));
      const re = S.VENUES.rijks.excludeTitle;
      check('N27-15: Rijksmuseum — the print cabinets\' Dutch name is dropped too', re.test('In de prentenkabinetten van het Rijksmuseum'));
      const real = ['Carel Visser in the Rijksmuseum Gardens', 'Isamu Noguchi: In the Rijksmuseum gardens', 'Women on Paper', 'The best Italian drawings', 'At Home in the 17th Century'];
      check('N27-16: Rijksmuseum — shows with like names stay', !real.some(t => re.test(t)), real.filter(t => re.test(t)).join(' | '));
    }

    // Names as this run read them; what else the two museums listed stays.
    const names = (id, venue, what, out, keep) => {
      const re = S.VENUES[venue].excludeTitle, wrong = [...out.filter(t => !re.test(t)), ...keep.filter(t => re.test(t))];
      check(`${id}: ${what}`, !wrong.length, wrong.join(' | '));
    };
    names('N27-17', 'uffizi', 'Uffizi — the fashion museum\'s arrangement and the king\'s furniture are dropped, its shows stay',
      ['At Palazzo Pitti the 20th century showcased in 40 dreamlike dresses: the new arrangement at the museum of Costume and Fashion', 'At the Pitti Palace, the “very best” of the king’s furniture'],
      ['Sarmi’s Genius. A new exhibition at the Museum of Costume and Fashion', 'The Witch by Salvator Rosa displayed in Pitti Palace', 'Florence and Europe. Arts of the Eighteenth Century at the Uffizi', '1925-1955 Fashion in the Spotlight. The origins of Made in Italy']);
    names('N27-18', 'capo', 'Capodimonte — the Jodice memorial room and Tosatti\'s installation are dropped, its shows stay',
      ['Capodimonte ricorda Mimmo Jodice', 'Gian Maria Tosatti. Damasa'],
      ['Andrea Fogli. Atlas Partenope', 'Capodimonte doppio Caravaggio. L’Ecce Homo e La Flagellazione di Cristo', 'Oltre Caravaggio. Un nuovo racconto della pittura a Napoli']);

    {
      // The Louvre turns away its past list and one show page the first time, and nothing the second time.
      const LV = 'https://www.louvre.fr/en/', SHOW = LV + 'what-s-on/exhibitions/', PAST = LV + 'what-s-on/past-exhibitions';
      // "See more" is taken out: a saved page can load no more, and each press waits 12 seconds for it.
      const saved = f => fs.readFileSync(path.join(DOCS, 'listing_pages', f), 'utf8').replace(/LoadMoreList_button/g, 'more');
      const body = { list: saved('louvre_current_2026-11.html'), past: saved('louvre_past_2026-12.html'), show: saved('louvre_sculpting_colour.html') };
      const asked = [];
      let refusing = true;
      await page.route(u => u.hostname === 'www.louvre.fr', r => {
        const url = r.request().url();
        if (r.request().resourceType() !== 'document') return r.abort().catch(() => {});
        asked.push(url);
        const no = refusing && (url === PAST || url === SHOW + 'hosts-at-the-louvre');
        const html = url.startsWith(PAST) ? (url === PAST ? body.past : '<body><p>' + 'No exhibition this year. '.repeat(20) + '</p></body>')
          : url.startsWith(SHOW) ? body.show : body.list;
        return r.fulfill({ status: no ? 429 : 200, contentType: 'text/html; charset=utf-8', body: no ? 'Too many requests' : html }).catch(() => {});
      });
      const quiet = async fn => { const log = console.log; console.log = () => {}; try { return await fn(); } finally { console.log = log; } };
      const first = await quiet(() => S.scrapeVenue(page, 'louvre'));
      const hosts = rows => rows.find(r => r.url.endsWith('/hosts-at-the-louvre')) || {};
      S.holdForRetry('louvre', first, '2026-12-14T15:00:00Z');
      check('N27-19: Louvre — the pages turned away are held for the end of the run',
        S.HELD.has('louvre') && S.HELD.get('louvre').pages.length === 1 && !hosts(first).summary && /refused us \(HTTP 429\)/.test(hosts(first).notes), JSON.stringify(hosts(first).notes));
      const before = asked.length;
      refusing = false;
      const again = S.HELD.has('louvre') ? await quiet(() => S.retryHeld(page, 'louvre')) : first;
      const urls = again.map(r => r.url), asked2 = asked.slice(before);
      check('N27-20: Louvre — a show page turned away is read the second time, its refusal note gone',
        hosts(again).summary && !/could not be read/.test(hosts(again).notes), JSON.stringify(hosts(again)).slice(0, 300));
      check('N27-21: Louvre — the past list turned away is read at its new address, its shows opened, its marker row gone',
        ['michelangelo-rodin', 'the-carracci-drawings', 'jacques-louis-david'].every(s => again.some(r => r.url === SHOW + s && r.summary)) && !again.some(r => r.title === '[past page]'), urls.join(' '));
      check('N27-22: Louvre — nothing already read is asked for twice, and no show comes twice',
        asked2.length > 0 && !asked2.includes(SHOW + 'zurbaran') && !asked2.some(u => u.includes('/exhibitions-and-events/')) && new Set(urls).size === urls.length, asked2.join(' '));
      check('N27-23: a page the site says does not exist is not held', (() => {
        S.holdForRetry('louvre', [{ title: 'Gone', url: SHOW + 'gone', notes: '', detailFailed: true, _askAgain: false }], ''); const h = S.HELD.has('louvre'); S.HELD.clear(); return !h; })());
      S.holdForRetry('khm', [{ title: 'X', url: 'https://www.khm.at/en/exhibitions/x', notes: '', detailFailed: true, _askAgain: true }], '');
      check('N27-24: only a venue marked for it is asked again', !S.HELD.size);
    }
    {
      const row = (title, start_date, end_date) => ({ venue_code: 'khm', title, start_date, end_date, url: 'https://www.khm.at/' + title, notes: '' });
      const got = require('../qc.js').backwardsDates([row('fine', '2026-10-20', '2027-03-29'), row('backwards', '2027-10-20', '2027-03-14'), row('one day', '2026-10-20', '2026-10-20'), row('no opening', '', '2027-03-14'), row('no closing', '2026-10-20', '')]);
      check('N27-25: QC — a show that opens after it closes is named, and no other', got.length === 1 && got[0].title === 'backwards' && got[0].line === 3, JSON.stringify(got));
    }
  } finally {
    await browser.close();
  }
  console.log(failures ? `\nsweep_nov27_pages: ${failures} failed` : '\nsweep_nov27_pages: all passed');
  process.exitCode = failures ? 1 : 0;
})().catch(e => { console.log('FAIL  sweep_nov27_pages crashed — ' + e.message); process.exitCode = 1; });
