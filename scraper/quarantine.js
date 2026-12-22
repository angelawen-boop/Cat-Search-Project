#!/usr/bin/env node
/**
 * quarantine.js — the sweep's copy of her quarantine: a show at a quarantined address is not opened and not
 * written (her decision; docs/sweep_operation.md, "Quarantined shows").
 *
 * The app's store holds the quarantine; a sweep cannot read it, so a session saves a copy before each sweep:
 *   node scraper/quarantine.js <the store's quarantine/rows, saved to a file>
 * Matched on venue + address only, the app's own key. A show at a new address is swept, and the app settles it.
 */
'use strict';
const fs = require('fs');
const path = require('path');
const { normalizeUrlKey } = require('./keys.js');

const COPY = path.join(__dirname, 'output', 'quarantine.json');

/** The rows map inside a saved store read, whatever wraps it (the document, its data, one JSON line of several); null if none. */
function rowsIn(text) {
  const tries = [text, ...String(text).split('\n')];
  for (const t of tries) {
    let o; try { o = JSON.parse(t); } catch { continue; }
    for (const x of [o, o && o.data, o && o.data && o.data.data]) {
      if (x && x.rows && typeof x.rows === 'object' && !Array.isArray(x.rows)) return x.rows;
    }
  }
  return null;
}

/** The copy to keep: blocked entries only, by key, with their titles for a reader. */
function copyOf(rows, savedAt = new Date().toISOString()) {
  const shows = {};
  for (const k of Object.keys(rows).sort()) if (rows[k] && rows[k].state !== 'released') shows[k] = rows[k].title || '';
  return { savedAt, shows };
}

/** { savedAt, keys }; no copy, or one that cannot be read, skips nothing. */
function readCopy(file = COPY) {
  try { const c = JSON.parse(fs.readFileSync(file, 'utf8')); return { savedAt: c.savedAt || '', keys: new Set(Object.keys(c.shows || {})) }; }
  catch { return { savedAt: '', keys: new Set() }; }
}

const isQuarantined = (venue, url, keys) => { const u = normalizeUrlKey(url); return !!u && keys.has(venue + '|' + u); };

/** The rows that go on. Each one left out is named in the log with its address, which sweep_diff.js reads (LOG_LINE). */
function withoutQuarantined(rows, venue, keys, log = () => {}) {
  return rows.filter(r => {
    if (!isQuarantined(venue, r.url, keys)) return true;
    log(`    quarantined, not opened: ${r.title || '(no title)'} — ${r.url}`);
    return false;
  });
}
const LOG_LINE = /\] \[([a-z0-9-]+)\]\s+quarantined, not opened: .* — (\S+)$/;

module.exports = { COPY, rowsIn, copyOf, readCopy, isQuarantined, withoutQuarantined, LOG_LINE };

if (require.main === module) {
  const file = process.argv[2];
  if (!file) { console.log('usage: node scraper/quarantine.js <saved quarantine/rows>'); process.exit(1); }
  const rows = rowsIn(fs.readFileSync(file, 'utf8'));
  if (!rows) { console.log(`No quarantine found in ${file}. The copy is left as it was.`); process.exit(1); }
  const copy = copyOf(rows);
  fs.writeFileSync(COPY, JSON.stringify(copy, null, 2) + '\n');
  console.log(`${Object.keys(copy.shows).length} quarantined shows copied for the sweep.`);
}
