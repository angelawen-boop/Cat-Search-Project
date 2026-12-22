#!/usr/bin/env node
/*
 * listing_pages.proof.js — where each row was seen, and Tate's whole list (scraper/fixtures/listing_pages.js),
 * proven by planted faults: each rule undone in a copy of the scraper, each caught by its own check.
 * Run through the watched runner: node scraper/run_tests.js --prove listing_pages
 */
'use strict';
const fs = require('fs');
const path = require('path');
const { proof } = require('./kit.js');

const P = proof('the listing pages');
// The saved pages live in docs/, which the copy leaves out: linked, read only.
fs.symlinkSync(path.join(__dirname, '..', '..', 'docs'), path.join(P.root, 'docs'));
const check = () => P.run([P.file('scraper/fixtures/listing_pages.js')]);
const SP = 'scraper/sweep_prototype.js';
const once = (from, to) => was => { if (was.split(from).length !== 2) throw new Error(`"${from}" is not in the file exactly once`); return was.replace(from, () => to); };
// One venue's recipe only: the first `from` after its opening line.
const inVenue = (venue, from, to) => was => {
  const at = was.search(new RegExp(`^  '?${venue}'?: \\{$`, 'm')), i = was.indexOf(from, at), end = was.indexOf('\n  },\n', at);
  if (at < 0 || i < 0 || i > end) throw new Error(`"${from}" is not in ${venue}'s recipe`);
  return was.slice(0, i) + to + was.slice(i + from.length);
};
const own = id => new RegExp(`^FAIL  ${id}:`);

P.control('LQ-00', 'the listings as written', [], check, /listing_pages: \d+ passed, 0 failed/);
P.fault('LQ-01', "Tate Modern's whole list never asked for", [[SP, once('if (r.ok && v.wholeList) {', 'if (false) {')]], check, own('LP-tate-modern-whole-count'));
P.fault('LQ-02', "Tate Britain's whole list never asked for", [[SP, once('if (r.ok && v.wholeList) {', 'if (false) {')]], check, own('LP-tate-britain-only'));
P.fault('LQ-03', 'a short list passed as complete', [[SP, once('return shown < total ?', 'return false ?')]], check, own('LP-tate-modern-short-total'));
P.fault('LQ-04', 'a complete list reported short', [[SP, once('return shown < total ?', 'return shown <= total ?')]], check, own('LP-tate-modern-whole-total'));
P.fault('LQ-05', 'a venue whose links are not recognised', [[SP, inVenue('tate-modern', `selector: 'a[href*="/whats-on/tate-modern/"]'`, `selector: 'a[href*="/nowhere/"]'`)]], check, own('LP-tate-modern-whole-read'));
P.fault('LQ-06', 'a page recorded twice on a row', [[SP, once('_pages: [ctx], _titleNote', '_pages: [ctx, ctx], _titleNote')]], check, own('LP-artic-once'));
P.fault('LQ-07', "the Art Institute's menu promo read as a listing", [[SP, inVenue('artic', 'within:', 'withinNot:')]], check, own('LP-artic-only'));
P.fault('LQ-08', 'a show listed on an archive year before it opened', [[SP, inVenue('artic', 'within:', 'withinNot:')]], check, own('LP-artic-qc'));
P.fault('LQ-09', "the Louvre's menu promo read as a listing", [[SP, inVenue('louvre', 'within:', 'withinNot:')]], check, own('LP-louvre-absent'));
P.fault('LQ-10', "a short list left out of the run's report", [['scraper/sweep_diff.js', once('for (const x of v.shortLists) put(', 'for (const x of []) put(')]], check, own('LP-report'));
P.fault('LQ-11', "Tate's series name dropped from the title", [[SP, once('if (rule.linkLabel) {', 'if (false) {')]], check, own('LP-tate-britain-name'));
P.fault('LQ-12', 'the Tate Britain Commission let through', [[SP, once('if (rule.linkLabel) {', 'if (false) {')]], check, own('LP-tate-britain-absent'));
P.done();
