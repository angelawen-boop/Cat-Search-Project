#!/usr/bin/env node
/*
 * sweep_nov27_pages.proof.js — the 27 Nov home run's fixes and the December container run's (scraper/fixtures/sweep_nov27_pages.js) proven by
 * planted faults: each recipe rule or step undone in a copy of the scraper, each caught by its own check; the
 * clean copy passes.
 * Run through the watched runner: node scraper/run_tests.js --prove sweep_nov27_pages
 */
'use strict';
const fs = require('fs');
const path = require('path');
const { proof } = require('./kit.js');

const P = proof("the 27 Nov home run's fixes");
// The saved pages live in docs/, which the copy leaves out: linked, read only.
fs.symlinkSync(path.join(__dirname, '..', '..', 'docs'), path.join(P.root, 'docs'));
const TEST = 'scraper/fixtures/sweep_nov27_pages.js';
const check = () => P.run([P.file(TEST)]);
const SP = 'scraper/sweep_prototype.js';
const once = (from, to) => was => { if (was.split(from).length !== 2) throw new Error(`"${from}" is not in the file exactly once`); return was.replace(from, to); };
const own = id => new RegExp(`^FAIL  ${id}:`);

P.control('NQ-00', 'the fixes as written', [], check, /sweep_nov27_pages: all passed/);
P.fault('NQ-01', "Menil's text not stopped at its Support heading", [[SP, once(`    descriptionUntil: /^Support\\b/,\n`, ``)]], check, own('N27-01'));
P.fault('NQ-02', "Menil's curator credit kept", [[SP, once(`    creditPara: /^[^.]{0,160}\\b(?:is|was) (?:co-)?curated by\\b/,\n`, ``)]], check, own('N27-02'));
P.fault('NQ-03', "Cincinnati's \"Curated by\" paragraph kept", [[SP, once(`|Curated by\\b)/,`, `)/,`)]], check, own('N27-04'));
P.fault('NQ-04', "Cincinnati's sponsor line kept", [[SP, once(`|[^.!?]*\\bis made possible by\\b`, ``)]], check, own('N27-05'));
P.fault('NQ-05', "Cincinnati's Special Features page read as a listing of shows", [[SP, once(`    notShows: { path: '/art/exhibitions/special-features/', ctx: 'special features', label: 'special feature' },\n`, ``)]], check, own('N27-06'));
P.fault('NQ-06', 'a kept name not dropped from the listing', [[SP, once(`  if (notShows) {\n    const kept = rows.filter(`, `  if (false) {\n    const kept = rows.filter(`)]], check, own('N27-07'));
P.fault('NQ-07', 'every show dropped, not only the kept names', [[SP, once(` || !notShows.names.has(notShowKey(r.title))) return true;`, `) return true;`)]], check, own('N27-08'));
P.fault('NQ-08', 'the names kept by earlier sweeps forgotten', [[SP, once(`  const kept = readNotShows(code), have = `, `  const kept = { names: [] }, have = `)]], check, own('N27-10'));
P.fault('NQ-09', "the Rijksmuseum's 20th-century galleries kept", [[SP, once('^20th-century galleries$|', '')]], check, own('N27-11'));
P.fault('NQ-10', "the Rijksmuseum's print cabinets kept, English name", [[SP, once('^In the Rijksmuseum print cabinets$|', '')]], check, own('N27-12'));
P.fault('NQ-11', 'Operation Night Watch kept', [[SP, once('|^Operation Night Watch\\b/i', '/i')]], check, own('N27-13'));
P.fault('NQ-12', 'every Rijksmuseum row dropped', [[SP, once('/^20th-century galleries$|', '/^|')]], check, own('N27-14'));
P.fault('NQ-13', "the print cabinets' Dutch name kept", [[SP, once('^In de prentenkabinetten van het Rijksmuseum$|', '')]], check, own('N27-15'));
P.fault('NQ-14', 'the garden shows dropped with the print cabinets', [[SP, once('^In the Rijksmuseum print cabinets$|', 'In the Rijksmuseum|')]], check, own('N27-16'));
P.fault('NQ-15', "the Uffizi's rule gone", [[SP, once('\\bnew arrangement at the museum of Costume and Fashion\\b|', '')]], check, own('N27-17'));
P.fault('NQ-16', "Capodimonte's rule gone", [[SP, once('^Capodimonte ricorda Mimmo Jodice$|', '')]], check, own('N27-18'));
P.fault('NQ-17', 'the Louvre not marked for a second try', [[SP, once('    retryAtEnd: true,\n', '')]], check, own('N27-19'));
P.fault('NQ-18', 'a show page turned away not asked again', [[SP, once('const failedShows = rows => rows.filter(', 'const failedShows = rows => [].filter(')]], check, own('N27-20'));
P.fault('NQ-19', "the Louvre's past list read at its old address", [[SP, was => was.replace(/'\/en\/what-s-on\/past-exhibitions'/g, "'/en/exhibitions-and-events/past-exhibitions'")]], check, own('N27-21'));
P.fault('NQ-20', 'every page asked for again', [[SP, once(' && !(again && again.read.has(r))', '')]], check, own('N27-22'));
P.fault('NQ-21', 'a dead link asked for again', [[SP, once('r.detailFailed && r._askAgain)', 'r.detailFailed)')]], check, own('N27-23'));
P.fault('NQ-22', 'every venue asked again', [[SP, once('  if (!VENUES[code].retryAtEnd) return;\n', '')]], check, own('N27-24'));
P.fault('NQ-23', 'QC blind to backwards dates', [['scraper/qc.js', once('x.start > x.end', 'false')]], check, own('N27-25'));
P.done();
