// Fixtures for PACING in sweep_prototype.js — her machine's gatekeeper lanes.
//
// Every rule is asked directly, and the pacer is driven with a gap of
// milliseconds instead of seconds: the same code, a shorter clock. What is
// worth proving is what the design promises her — one venue at a time behind
// a gatekeeper, a gap between its pages, different gatekeepers side by side,
// and a refusal stopping the venue that refused and no other.

const test = require('node:test');
const assert = require('node:assert');
const {
  gatekeeperFrom, objectionFrom, knownGatekeepers, makePacer, pacedWithheld,
} = require('./sweep_prototype.js');

const CF = { 'cf-ray': '8a1b-CDG', server: 'cloudflare' };
const PLAIN = { server: 'Apache' };

test('P-001 the gatekeeper is read off the reply, never assumed', () => {
  assert.strictEqual(gatekeeperFrom(CF, 'https://www.musee-orsay.fr/en'), 'Cloudflare');
  assert.strictEqual(gatekeeperFrom({ server: 'cloudflare' }, 'https://x.org'), 'Cloudflare');
  assert.strictEqual(gatekeeperFrom({ 'x-vercel-id': 'syd1::abc' }, 'https://www.metmuseum.org'), 'Vercel');
  // Nothing in front identified itself: a lane of its own, named by host.
  assert.strictEqual(gatekeeperFrom(PLAIN, 'https://MadParis.fr/?page=x'), 'site:madparis.fr');
  assert.strictEqual(gatekeeperFrom(undefined, 'https://madparis.fr/'), 'site:madparis.fr');
});

test('P-002 an objection is a refusal or a bot check — including a check served with 200', () => {
  assert.strictEqual(objectionFrom(403, CF, 'Just a moment...'), 'BLOCKED_HTTP_403');
  assert.strictEqual(objectionFrom(429, PLAIN, ''), 'BLOCKED_HTTP_429');
  assert.strictEqual(objectionFrom(200, { ...CF, 'cf-mitigated': 'challenge' }, ''), 'BLOCKED_CHALLENGE');
  assert.strictEqual(objectionFrom(200, CF, 'Just a moment...'), 'BLOCKED_CHALLENGE');
  assert.strictEqual(objectionFrom(200, CF, 'Attention Required! | Cloudflare'), 'BLOCKED_CHALLENGE');
  // A real page, and a real page that merely MENTIONS a moment, are not.
  assert.strictEqual(objectionFrom(200, CF, 'Exhibitions | Musée d’Orsay'), null);
  assert.strictEqual(objectionFrom(200, CF, 'Stop! Just a moment of Degas'), null);
  // A dead link is the venue's own fault, not an objection to us.
  assert.strictEqual(objectionFrom(404, CF, 'Not found'), null);
});

test('P-003 no waiting period: nothing is skipped for what an earlier run recorded (her decision)', () => {
  const sweep = require('fs').readFileSync(require('path').join(__dirname, 'sweep_prototype.js'), 'utf8');
  assert.doesNotMatch(sweep, /SKIPPED — behind|Quiet period|Not asked again before/);
});

test('P-004 the newest record of a venue\'s gatekeeper wins', () => {
  const k = knownGatekeepers([
    { savedAt: '2026-09-26T10:00:00Z', gatekeepers: { orsay: 'Cloudflare', mad: 'site:madparis.fr' } },
    { savedAt: '2026-09-20T10:00:00Z', gatekeepers: { orsay: 'Akamai', met: 'Vercel' } },
  ]);
  assert.deepStrictEqual(k, { orsay: 'Cloudflare', mad: 'site:madparis.fr', met: 'Vercel' });
});

const GAP = 60;
const pacer = (known, extra = {}) => makePacer({ gapMs: GAP, known, random: () => 0.5, sleepChunkMs: 5, ...extra });

test('P-005 behind one gatekeeper: one venue at a time, and a gap between pages', async () => {
  const p = pacer({ orsay: 'Cloudflare', artic: 'Cloudflare' });
  const times = [];
  const venue = async (code, pages) => {
    for (let i = 0; i < pages; i++) {
      assert.strictEqual(await p.before(code, `https://x/${code}/${i}`), null);
      times.push({ code, t: Date.now() });
      await p.after(code, `https://x/${code}/${i}`, 200, CF, 'A page');
    }
    p.release(code);
  };
  await Promise.all([venue('orsay', 3), venue('artic', 2)]);
  // Never interleaved: every orsay page before any artic page.
  assert.deepStrictEqual(times.map(x => x.code), ['orsay', 'orsay', 'orsay', 'artic', 'artic']);
  for (let i = 1; i < times.length; i++) {
    assert.ok(times[i].t - times[i - 1].t >= GAP - 5, `gap ${i} was ${times[i].t - times[i - 1].t}ms`);
  }
  assert.ok(p.waited('artic') >= 2 * GAP - 10, 'artic\'s wait for the lane is counted as waiting, not work');
});

test('P-005b the gap runs from when a page finished, so the site never sees two closer than the gap', async () => {
  // The museum's side: when each request ARRIVES. Page 1 is slow to leave (a crowded
  // machine) and slow to load; page 2 leaves at once. Counted from when page 1 was
  // asked for, page 2 arrived 30ms short.
  const p = pacer({ orsay: 'Cloudflare' });
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const arrived = [];
  for (const lag of [30, 0]) {
    assert.strictEqual(await p.before('orsay', 'https://x/orsay'), null);
    await sleep(lag);
    arrived.push(Date.now());
    await sleep(20);
    await p.after('orsay', 'https://x/orsay', 200, CF, 'A page');
  }
  p.release('orsay');
  assert.ok(arrived[1] - arrived[0] >= GAP, `the site saw them ${arrived[1] - arrived[0]}ms apart`);
});

test('P-006 different gatekeepers run side by side', async () => {
  const p = pacer({ orsay: 'Cloudflare', mad: 'site:madparis.fr' });
  // Warm both lanes so the next request of each needs the full gap.
  await p.before('orsay', 'u'); await p.after('orsay', 'u', 200, CF, 'x');
  await p.before('mad', 'u'); await p.after('mad', 'u', 200, PLAIN, 'x');
  const t0 = Date.now();
  await Promise.all([p.before('orsay', 'u2'), p.before('mad', 'u2')]);
  const took = Date.now() - t0;
  assert.ok(took < 2 * GAP - 10, `both lanes waited one gap together, not two in turn (${took}ms)`);
});

test('P-007 a refusal stops that venue only; the next behind the same gatekeeper goes on, still paced (her decision)', async () => {
  const p = pacer({ orsay: 'Cloudflare', artic: 'Cloudflare' });
  await p.before('orsay', 'a'); await p.after('orsay', 'a', 200, CF, 'x');
  await p.before('orsay', 'b');
  assert.strictEqual(await p.after('orsay', 'b', 403, CF, 'Just a moment...'), 'BLOCKED_HTTP_403');
  // Orsay asks nothing more, not even once to "check".
  assert.strictEqual(await p.before('orsay', 'c'), 'VENUE_STOPPED');
  const t0 = Date.now();
  p.release('orsay');
  assert.strictEqual(await p.before('artic', 'a'), null);
  assert.ok(Date.now() - t0 >= GAP - 5, 'the gap still holds after a refusal');
  assert.strictEqual(await p.after('artic', 'a', 200, CF, 'x'), null);
  const l = p.snapshot().lanes.Cloudflare;
  assert.deepStrictEqual(l.refused.map(r => [r.venue, r.venuePage, r.venueCleanBefore]), [['orsay', 2, 1]]);
  assert.strictEqual(l.clean, 2);
});

test('P-008 an unknown gatekeeper is read off the first reply, with every lane paused for it', async () => {
  const p = pacer({ orsay: 'Cloudflare' });
  await p.before('orsay', 'a'); await p.after('orsay', 'a', 200, CF, 'x');
  // mad's gatekeeper is unknown: its first page is spaced from orsay's.
  const t0 = Date.now();
  assert.strictEqual(await p.before('mad', 'm1'), null);
  assert.ok(Date.now() - t0 >= GAP - 10);
  // While mad's first page is out, orsay's lane does not fire.
  let orsayFired = false;
  const orsayNext = p.before('orsay', 'b').then(() => { orsayFired = true; });
  await new Promise(r => setTimeout(r, 2 * GAP));
  assert.strictEqual(orsayFired, false, 'a lane fired beside a page whose gatekeeper was unknown');
  await p.after('mad', 'https://madparis.fr/?page=x', 200, PLAIN, 'x');
  await orsayNext;
  assert.strictEqual(orsayFired, true);
  assert.deepStrictEqual(p.snapshot().gatekeepers, { orsay: 'Cloudflare', mad: 'site:madparis.fr' });
});

test('P-009 after a refusal, a venue whose gatekeeper is unknown is still asked', async () => {
  const p = pacer({ orsay: 'Cloudflare' });
  await p.before('orsay', 'a'); await p.after('orsay', 'a', 403, CF, '');
  assert.strictEqual(await p.before('brit', 'a'), null);
});

test('P-010 what is written to disk: a finish, never a refusal — first page or part-way', () => {
  assert.strictEqual(pacedWithheld(null), null);                                        // container
  assert.strictEqual(pacedWithheld({ clean: 12, objection: null }), null);              // finished
  assert.match(pacedWithheld({ clean: 0, objection: 'BLOCKED_HTTP_403' }) || '', /on its first page/);
  assert.match(pacedWithheld({ clean: 11, objection: 'BLOCKED_CHALLENGE' }) || '', /after 11 clean/);
});

// ── HEADED ────────────────────────────────────────────────────────────────
const fs = require('fs');
const os = require('os');
const path = require('path');
const { splitHeaded, headedBatches, tabStates, readyBatch, headedProfileSeeded, HEADED_PROFILE_DIR } = require('./sweep_prototype.js');

test('H-001 headed venues go to the visible Chrome on her machine only', () => {
  // Venues of its own: which real venues are headed is the recipes' to say (routing.test.js).
  const own = { a: { headed: true }, b: {}, c: { headed: true }, d: {} };
  const codes = ['a', 'b', 'c', 'd'];
  assert.deepStrictEqual(splitHeaded(codes, true, own), { headed: ['a', 'c'], headless: ['b', 'd'] });
  // The container has no Chrome and no screen: everything headless, for markers.
  assert.deepStrictEqual(splitHeaded(codes, false, own), { headed: [], headless: codes });
});

test('H-002 an unseeded profile is recognised, so nothing is risked on it', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'cw-profile-'));
  assert.strictEqual(headedProfileSeeded(dir), false);
  fs.mkdirSync(path.join(dir, 'Default'));
  assert.strictEqual(headedProfileSeeded(dir), true);
  fs.rmSync(dir, { recursive: true });
});

test('H-003 the sweep uses the same profile folder and Chrome list that probe_headed.js seeds', () => {
  const probe = fs.readFileSync(path.join(__dirname, 'probe_headed.js'), 'utf8');
  assert.match(probe, /const PROFILE_DIR = path\.join\(__dirname, 'chrome_profile'\);/);
  assert.strictEqual(HEADED_PROFILE_DIR, path.join(__dirname, 'chrome_profile'));
  const list = src => (src.match(/function resolveChrome\(\) \{[\s\S]*?\]/) || [''])[0].match(/'[^']+'/g);
  const sweep = fs.readFileSync(path.join(__dirname, 'sweep_prototype.js'), 'utf8');
  assert.deepStrictEqual(list(sweep), list(probe));
});

// ── HEADED, MODE B — her Chrome, attached to (29 Sep) ─────────────────────
// Real Chromium, about:blank only: nothing here reaches the network. Ports are
// picked free, never 9222, so a test run cannot touch a Chrome she has open.
const net = require('net');
const { spawn } = require('child_process');
const { HEADED_DEBUG_PORT, attachHeadedContext, resolveChromium } = require('./sweep_prototype.js');

const freePort = () => new Promise(res => {
  const srv = net.createServer().listen(0, '127.0.0.1', () => { const p = srv.address().port; srv.close(() => res(p)); });
});
const tabs = async port => (await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()).filter(t => t.type === 'page');

test('H-005 the sweep attaches on the port probe_headed.js open starts Chrome with', () => {
  const probe = fs.readFileSync(path.join(__dirname, 'probe_headed.js'), 'utf8');
  const port = Number((probe.match(/const DEBUG_PORT = (\d+);/) || [])[1]);
  assert.strictEqual(HEADED_DEBUG_PORT, port);
  assert.match(probe, /`--remote-debugging-port=\$\{DEBUG_PORT\}`/);
});

test('H-006 attaching, working in a tab and finishing leaves her Chrome and her tab as they were', async () => {
  const port = await freePort();
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'cw-b-'));
  const chrome = spawn(resolveChromium(), [`--user-data-dir=${dir}`, `--remote-debugging-port=${port}`,
    '--headless=new', '--no-sandbox', '--no-first-run', 'about:blank'], { stdio: 'ignore' });
  try {
    // Her tab is whatever Chrome opened with; it is known by its id.
    let before = [];
    for (let i = 0; i < 50 && !before.length; i++) {
      await new Promise(r => setTimeout(r, 200));
      before = await tabs(port).catch(() => []);
    }
    assert.strictEqual(before.length, 1);
    const { context, detach } = await attachHeadedContext(port);
    const page = await context.newPage();                 // what the worker does per venue
    assert.strictEqual((await tabs(port)).length, 2);
    await page.close();
    await detach();
    await new Promise(r => setTimeout(r, 500));
    assert.strictEqual(chrome.exitCode, null, 'her Chrome is still running');
    assert.deepStrictEqual((await tabs(port)).map(t => t.id), before.map(t => t.id), 'her tab, and only her tab, is left');
  } finally {
    chrome.kill();
    await new Promise(r => setTimeout(r, 300));
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('H-007 no Chrome open: refused before anything is asked, and says how to open one', async () => {
  const port = await freePort();
  await assert.rejects(attachHeadedContext(port), e =>
    /no open Chrome to work in/.test(e.message) && /probe_headed\.js open/.test(e.message) && /LEAVE IT OPEN/.test(e.message));
});

// ── HEADED, IN BATCHES ────────────────────────────────────────────────────
const VEN = {
  a: { base: 'https://www.a.org', pages: [{ path: '/shows' }], batch: 2, turn: 2 },
  b: { base: 'https://b.org', pages: [{ path: '/shows' }], batch: 1, turn: 1 },
  c: { base: 'https://www.c.org', pages: [{ path: '/shows' }], batch: 2, turn: 1 },
  d: { base: 'https://www.d.org', pages: [{ path: '/shows' }] },
};
const TAB = (url, title = 'Exhibitions') => ({ type: 'page', url, title });

test('H-008 headed venues run batch by batch, by turn; one with no batch goes last', () => {
  assert.deepStrictEqual(headedBatches(['a', 'b', 'c', 'd'], VEN), [['b'], ['c', 'a'], ['d']]);
  assert.deepStrictEqual(headedBatches(['a'], VEN), [['a']]);
  assert.deepStrictEqual(headedBatches([], VEN), []);
});

test('H-009 each tab is told ready, missing or on a bot check', () => {
  assert.deepStrictEqual(tabStates(['a', 'b', 'c'], [TAB('https://a.org/shows/1'), TAB('https://b.org/', 'Just a moment...'), TAB('https://other.org/?u=c.org')], VEN),
    [{ code: 'a', state: 'ok' }, { code: 'b', state: 'showing a bot check' }, { code: 'c', state: 'no tab open' }]);
});

test('H-010 a batch starts only when every one of its tabs is ready', async () => {
  const run = async (tabsInTurn, { first, answers }) => {
    let asked = 0, looked = 0;
    const ok = await readyBatch(['a', 'c'], { first, venues: VEN, logFn: () => {},
      tabs: async () => tabsInTurn[Math.min(looked++, tabsInTurn.length - 1)], ask: async () => answers[asked++] ?? false });
    return { ok, asked, looked };
  };
  const both = [TAB('https://a.org/'), TAB('https://c.org/')], one = [TAB('https://a.org/')];
  assert.deepStrictEqual(await run([both], { first: true, answers: [] }), { ok: true, asked: 0, looked: 1 });       // warmed already
  assert.deepStrictEqual(await run([both], { first: false, answers: [true] }), { ok: true, asked: 1, looked: 1 });  // a later batch waits for her
  assert.deepStrictEqual(await run([one, both], { first: true, answers: [true] }), { ok: true, asked: 1, looked: 2 });
  assert.deepStrictEqual(await run([null], { first: true, answers: [true] }), { ok: false, asked: 2, looked: 2 });  // no Chrome
  assert.strictEqual((await run([one], { first: true, answers: [] })).ok, false);                                  // never on its own
});
