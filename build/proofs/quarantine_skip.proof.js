#!/usr/bin/env node
/*
 * quarantine_skip.proof.js — a quarantined show not swept again (scraper/fixtures/quarantine_skip.js), proven by
 * planted faults, each caught by its own check; the clean copy passes.
 * Run through the watched runner: node scraper/run_tests.js --prove quarantine_skip
 */
'use strict';
const fs = require('fs');
const path = require('path');
const { proof } = require('./kit.js');

const P = proof('a quarantined show is not swept again');
// The saved pages live in docs/, which the copy leaves out: linked, read only.
fs.symlinkSync(path.join(__dirname, '..', '..', 'docs'), path.join(P.root, 'docs'));
const check = () => P.run([P.file('scraper/fixtures/quarantine_skip.js')]);
const SP = 'scraper/sweep_prototype.js', Q = 'scraper/quarantine.js', D = 'scraper/sweep_diff.js';
const once = (from, to) => was => { if (was.split(from).length !== 2) throw new Error(`"${from}" is not in the file exactly once`); return was.replace(from, () => to); };
const own = id => new RegExp(`^FAIL  ${id}:`);

P.control('QK-00', 'the skip as written', [], check, /quarantine_skip: all passed/);
P.fault('QK-01', 'nothing left out', [[SP, once(`    code, QUARANTINED.keys, log);`, `    code, new Set(), log);`)]], check, own('QS-01'));
P.fault('QK-02', 'opened first, then left out', [[SP, once(`await fetchIndividualPages(page, toFetch.filter(`, `await fetchIndividualPages(page, rows.filter(`)]], check, own('QS-01'));
P.fault('QK-03', 'not opened, but still written', [[SP, once(`await fetchIndividualPages(page, toFetch.filter(r => `, `toFetch.push(...rows.filter(r => !toFetch.includes(r)));\n  await fetchIndividualPages(page, toFetch.filter(r => !Quarantine.isQuarantined(code, r.url, QUARANTINED.keys) && `)]], check, own('QS-02'));
P.fault('QK-04', 'the venue not compared', [[Q, once(`!!u && keys.has(venue + '|' + u)`, `!!u && [...keys].some(k => k.endsWith('|' + u))`)]], check, own('QS-03'));
P.fault('QK-05', 'left out in silence', [[Q, once(`    log(\`    quarantined, not opened`, `    (() => {})(\`    quarantined, not opened`)]], check, own('QS-04'));
P.fault('QK-06', 'QC does not read the line', [[D, once(`quarantined.get(m[1]).add(m[2]);`, ``)]], check, own('QS-04'));
P.fault('QK-07', 'QC gives no cause', [[D, once(`if (setAside(log).has(s(p.url)))`, `if (false)`)]], check, own('QS-05'));
P.fault('QK-08', 'QC matches on the name', [[D, once(`if (setAside(log).has(s(p.url)))`, `if (setAside(log).size)`)]], check, own('QS-06'));
P.fault('QK-09', 'a show back from quarantine gets no word', [[D, once(`setAside(prev.log).has(s(r.url))`, `false`)]], check, own('QS-07'));
P.fault('QK-10', 'a released show stays out', [[Q, once(`rows[k] && rows[k].state !== 'released'`, `rows[k]`)]], check, own('QS-08'));
P.fault('QK-11', 'only one shape of reply read', [[Q, once(`[o, o && o.data, o && o.data && o.data.data]`, `[o]`)]], check, own('QS-09'));
P.fault('QK-12', 'a missing copy stops the sweep', [[Q, once(`  catch { return { savedAt: '', keys: new Set() }; }`, `  catch { return { savedAt: '', keys: new Set(['x|y']) }; }`)]], check, own('QS-10'));
P.done();
