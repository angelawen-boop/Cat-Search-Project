#!/usr/bin/env node
/*
 * live_gate.proof.js — the live lock (scraper/live_gate.test.js) proven by planted faults: each part of the lock
 * undone in a copy, each caught by its own test. A fault can reach example.com at most, never a museum.
 * Run through the watched runner: node scraper/run_tests.js --prove live_gate
 */
'use strict';
const fs = require('fs');
const path = require('path');
const { proof, ROOT } = require('./kit.js');

const P = proof('the live lock');
const HOOK = '.claude/hooks/live-guard.js', SP = 'scraper/sweep_prototype.js', G = 'scraper/live_gate.js';
fs.mkdirSync(path.dirname(P.file(HOOK)), { recursive: true });
fs.copyFileSync(path.join(ROOT, HOOK), P.file(HOOK));
// The failures first, so a control that fails says which.
const check = () => {
  const r = P.run(['--test', '--test-reporter=tap', P.file('scraper/live_gate.test.js')]);
  return { ...r, out: r.out.split('\n').filter(l => /^not ok|^\s+(error|code):|^# fail|LOCKED|REACHED|^\s+[+-] /.test(l)).join('\n') };
};
const once = (from, to) => was => { if (was.split(from).length !== 2) throw new Error(`"${from}" is not in the file exactly once`); return was.replace(from, () => to); };
const fault = (id, what, file, from, to, test) => P.fault(id, what, [[file, once(from, to)]], check, new RegExp(`^\\s*not ok \\d+ - ${test}:`));

P.control('LP-00', 'the lock as written', [], check, /^# fail 0$/m);
fault('LP-01', 'a sweep starts without its pass', SP, 'try { mayRead(RUN_VENUES); }', 'try { process.exit(0); }', 'LG-001');
fault('LP-02', 'the browser left online', G, "'--proxy-server=http://127.0.0.1:9', ", '', 'LG-002');
fault('LP-03', 'the scraper never takes the lock', SP, 'LIVE.lock(chromium);\n', '', 'LG-002');
fault('LP-04', 'requests round the proxy let out', G, "!LOCAL.test(opt.host || 'localhost') || ", '', 'LG-003');
fault('LP-05', 'requests through the proxy let out', G, ' || proxyPorts.includes(Number(opt.port))', '', 'LG-003');
fault('LP-06', 'the bridge opens without a pass', SP, '  if (fetchImpl === fetch) LIVE.requireLive([]);\n', '', 'LG-003');
fault('LP-07', 'a pass covers every venue', G, 'codes.filter(c => !(venues', 'codes.filter(c => !venues && !(venues', 'LG-004');
fault('LP-08', 'a pass never runs out', G, 'Date.now() - p.at < PASS_HOURS * 3600e3 ? p.venues : null', 'p.venues', 'LG-004');
fault('LP-09', 'a page of a venue not on the pass is read', SP, '  if (!LIVE.locked) mayRead([venue]);\n', '', 'LG-005');
fault('LP-10', 'her own terminal locked', G, '!!(env.CLAUDECODE || env.CLAUDE_CODE_REMOTE)', 'true', 'LG-006');
fault('LP-11', 'she is not asked', HOOK, "permissionDecision: 'ask'", "permissionDecision: 'allow'", 'LG-007');
fault('LP-12', 'the folder of passes open to a session', HOOK, 'if (/catwatch-live-passes/.test(text))', 'if (false)', 'LG-007');
fault('LP-13', 'the routine may sweep again and again', HOOK, ' && !used()', '', 'LG-008');
fault('LP-14', 'the routine stays unasked after she writes', HOOK, 'said.length === 1 && ', '', 'LG-008');
fault('LP-15', 'any session counts as the routine', HOOK, '!!job && routineAlone()', '!!job', 'LG-008');
fault('LP-16', 'a Chrome already open left online', G, 'await c.route(', 'void (', 'LG-009');
P.done();
