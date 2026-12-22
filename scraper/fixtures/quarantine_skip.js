/**
 * A QUARANTINED SHOW IS NOT SWEPT AGAIN (her decision; docs/sweep_operation.md, "Quarantined shows").
 *
 * Budapest's real recipe over its saved pages (docs/mfab_pages/), every request counted: a show at a quarantined
 * address is never asked for and never written, everything else is swept as before; QC says why it left, by address.
 *
 *   node scraper/fixtures/quarantine_skip.js     (proof: build/proofs/quarantine_skip.proof.js)
 */
'use strict';
require('../test_proofs.js').requireProven(__filename);   // not used until proven at this version (scraper/test_proofs.js)
const fs = require('fs');
const os = require('os');
const path = require('path');
const S = require('../sweep_prototype.js');
const Q = require('../quarantine.js');
const D = require('../sweep_diff.js');
S.useFixtureWaits();
const { chromium } = require('playwright');

const PAGES = path.join(__dirname, '..', '..', 'docs', 'mfab_pages');
const E = 'https://www.mfab.hu/exhibitions/';
const SERVED = { [E]: 'listing_2026-11-27.html' };
for (const f of fs.readdirSync(PAGES)) if (/^show_.+\.html$/.test(f)) SERVED[E + f.slice(5, -5) + '/'] = f;
const VASARELY = E + 'vasarely-120/', LIPCHITZ = E + 'lipchitz-a-cubist-sculptor/';

let failures = 0;
const check = (name, ok, got) => {
  if (ok) console.log('PASS  ' + name);
  else { failures++; console.log('FAIL  ' + name + (got !== undefined ? ' — got: ' + String(got).slice(0, 400) : '')); }
};

(async () => {
  const browser = await chromium.launch({ executablePath: S.resolveChromium() });
  const sweep = async keys => {
    const asked = [], lines = [];
    const context = await browser.newContext();
    await context.route(() => true, r => {
      const u = r.request().url(), f = SERVED[u];
      asked.push(u);
      return f ? r.fulfill({ status: 200, contentType: 'text/html; charset=utf-8', body: fs.readFileSync(path.join(PAGES, f)) }) : r.abort();
    });
    S.useQuarantineForFixtures(keys);
    const log = console.log; console.log = l => lines.push(String(l));
    let rows;
    try { rows = S.applyLookback(await S.scrapeVenue(await context.newPage(), 'mfab'), 'mfab', 'final').filter(r => !r.title.startsWith('[')); }
    finally { console.log = log; await context.close(); }
    return { rows, asked, lines };
  };
  try {
    const all = await sweep([]);
    // Written as the app stores them: venue, and the address without its closing slash. The Louvre's key names a Budapest address.
    const cut = await sweep(['mfab|' + VASARELY.replace(/\/$/, ''), 'louvre|' + LIPCHITZ.replace(/\/$/, '')]);
    check('QS-01: a quarantined show\'s page is never asked for', all.asked.includes(VASARELY) && !cut.asked.includes(VASARELY));
    check('QS-02: it is not written', all.rows.some(r => r.url === VASARELY) && !cut.rows.some(r => r.url === VASARELY));
    const others = x => JSON.stringify(x.rows.filter(r => r.url !== VASARELY).map(r => [r.url, r.title, r.start_date, r.end_date, r.summary]));
    check('QS-03: every other show is swept exactly as before', others(all) === others(cut) && cut.rows.length === all.rows.length - 1, `${all.rows.length} → ${cut.rows.length}`);

    // The log line QC reads, with the venue tag a sweep gives it.
    const said = cut.lines.filter(l => l.includes('quarantined, not opened'));
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'cw-quar-'));
    fs.writeFileSync(path.join(dir, 'log_x.txt'), said.map(l => l.replace('] ', '] [mfab] ')).join('\n') + '\n');
    const log = D.readLogs(dir);
    fs.rmSync(dir, { recursive: true });
    check('QS-04: it is named in the log, once, and QC reads its address', said.length === 1 && log.quarantined.get('mfab') && log.quarantined.get('mfab').has(VASARELY), said.join(' | '));

    const row = o => ({ venue_code: 'mfab', title: '', start_date: '', end_date: '2027-01-01', summary: 'text', url: '', notes: '', swept_at: '', ...o });
    const none = { excluded: new Map(), linksSeen: new Map(), short: new Map(), quarantined: new Map() };
    const gone = D.diffVenue('mfab', [], { run: 'run_2026-12-15_015339', rows: [row({ title: 'Vasarely 120', url: VASARELY }), row({ title: 'Vasarely 120: Members Hours', url: E + 'other/' })] }, log);
    const cause = u => (gone.gone.find(g => g.url === u) || {}).cause || '';
    check('QS-05: QC gives the quarantine as the cause, under her decisions', /in your quarantine/.test(cause(VASARELY)) && D.groupChanges({ venues: [gone] })[1].lines.some(l => l.includes(VASARELY)), cause(VASARELY));
    check('QS-06: a missing show that only shares the name is still unexplained', cause(E + 'other/') === 'UNEXPLAINED', cause(E + 'other/'));
    const back = D.diffVenue('mfab', [row({ title: 'Vasarely 120', url: VASARELY })], { run: 'run_2026-12-15_015339', rows: [row({ title: 'Kept', url: E + 'k/' })], log }, none);
    check('QS-07: a show she takes out of quarantine comes back as a new show, not a fault', !back.ruleStopped.length && back.added.length === 1 && /out of your quarantine/.test(back.added[0].note), JSON.stringify(back.added));

    const stored = { 'mfab|a': { title: 'A', state: 'blocked' }, 'mfab|b': { title: 'B', state: 'released' } };
    check('QS-08: a released show is not in the copy', Object.keys(Q.copyOf(stored).shows).join() === 'mfab|a', JSON.stringify(Q.copyOf(stored).shows));
    const wraps = [JSON.stringify({ rows: stored }), JSON.stringify({ data: { rows: stored } }), 'a notice\n' + JSON.stringify({ id: 'rows', data: { rows: stored } }) + '\n'];
    check('QS-09: the store\'s reply is read however it was saved; anything else is refused', wraps.every(w => Q.rowsIn(w)) && Q.rowsIn('{"rows":[]}') === null && Q.rowsIn('nothing') === null);
    check('QS-10: with no copy, nothing is left out', Q.readCopy(path.join(PAGES, 'no-such-file')).keys.size === 0);
  } finally {
    await browser.close();
  }
  console.log(failures ? `\nquarantine_skip: ${failures} failed` : '\nquarantine_skip: all passed');
  process.exitCode = failures ? 1 : 0;
})().catch(e => { console.log('FAIL  quarantine_skip crashed — ' + e.message); process.exitCode = 1; });
