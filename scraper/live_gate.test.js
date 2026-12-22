// No session reads a museum's live site without her yes (scraper/live_gate.js, .claude/hooks/live-guard.js).
// Every address here is example.com, never a museum.
'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');

const ROOT = path.join(__dirname, '..');
const HOOK = path.join(ROOT, '.claude', 'hooks', 'live-guard.js');
const GATE = JSON.stringify(path.join(ROOT, 'scraper', 'live_gate.js'));
const S = JSON.stringify(path.join(ROOT, 'scraper', 'sweep_prototype.js'));
const mod = name => JSON.stringify(require.resolve(name));
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'lg-'));
test.after(() => fs.rmSync(TMP, { recursive: true, force: true }));
const ENV = { ...process.env, TMPDIR: TMP, CLAUDECODE: '1' };
delete ENV.LIVE_SWEEP;

function node(args, env = {}) {
  const r = spawnSync('node', args, { cwd: TMP, encoding: 'utf8', timeout: 60000, env: { ...ENV, ...env } });
  return { status: r.status, out: (r.stdout || '') + (r.stderr || '') };
}

let n = 0;
function hook(command, { said = [{ text: 'hello', kind: 'human' }], session = 's' + (++n) } = {}) {
  const tr = path.join(TMP, 'tr' + (++n));
  fs.writeFileSync(tr, said.map(s => JSON.stringify({ type: 'user', origin: { kind: s.kind }, message: { content: s.text } })).join('\n'));
  const r = spawnSync('node', [HOOK], { encoding: 'utf8', env: ENV, input: JSON.stringify({ session_id: session, transcript_path: tr, tool_input: { command } }) });
  assert.strictEqual(r.status, 0, r.stderr);
  if (!r.stdout) return { say: 'nothing' };
  const o = JSON.parse(r.stdout).hookSpecificOutput;
  return { say: o.permissionDecision, why: o.permissionDecisionReason, command: (o.updatedInput || {}).command };
}
const passFor = v => hook(`LIVE_SWEEP=${v} node x.js`).command.match(/LIVE_SWEEP=(\w+)/)[1];

test('LG-001: a sweep with no pass is refused before it starts', () => {
  // The dead proxy and the tiny budget: should the lock ever fail, nothing real is asked.
  const dead = { HTTPS_PROXY: 'http://127.0.0.1:9', https_proxy: 'http://127.0.0.1:9' };
  for (const args of [['louvre'], [], ['--home', 'moma']]) {
    const r = node([path.join(ROOT, 'scraper', 'sweep_prototype.js'), '--budget-mins=0.02', ...args], dead);
    assert.strictEqual(r.status, 1, r.out);
    assert.match(r.out, /LIVE SITE LOCKED — she has not allowed .*Nothing was asked/);
  }
});

test('LG-002: a rehearsal gets its saved page; a page it did not serve never reaches the site', () => {
  const r = node(['-e', `
    const { chromium } = require(${mod('playwright')});
    const S = require(${S});
    (async () => {
      const b = await chromium.launch({ executablePath: S.resolveChromium(), args: ['--no-sandbox'] });
      const p = await b.newPage();
      await p.route('**/*', r => r.request().url().includes('saved') ? r.fulfill({ contentType: 'text/html', body: '<p>kept' }) : r.continue());
      await p.goto('https://example.com/saved'); console.log('saved: ' + await p.innerText('p'));
      await p.goto('https://example.com/other').then(() => console.log('REACHED'), e => console.log('stopped: ' + e.message.split('\\n')[0]));
      await b.close();
    })();`]);
  assert.match(r.out, /saved: kept/);
  assert.match(r.out, /stopped: .*ERR_PROXY_CONNECTION_FAILED/);
});

test('LG-009: in a Chrome already open, a page never reaches the site', () => {
  const r = node(['-e', `
    const { chromium } = require(${mod('playwright')}), { spawn } = require('child_process');
    const S = require(${S}), port = 20000 + process.pid % 20000;
    const c = spawn(S.resolveChromium(), ['--headless', '--no-sandbox', '--remote-debugging-port=' + port, '--user-data-dir=' + ${JSON.stringify(path.join(TMP, 'chrome'))}, 'about:blank'], { stdio: 'ignore' });
    (async () => {
      let b; for (let i = 0; !b && i < 60; i++) b = await chromium.connectOverCDP('http://127.0.0.1:' + port).catch(() => new Promise(r => setTimeout(r, 250)));
      const p = await b.contexts()[0].newPage();
      await p.goto('https://example.com/other').then(() => console.log('REACHED'), e => console.log('stopped: ' + e.message.split('\\n')[0]));
      await b.close(); c.kill('SIGKILL');
    })();`]);
  assert.match(r.out, /stopped: .*ERR_FAILED/);
});

test("LG-003: the scraper's own requests are locked too, through the proxy or round it", () => {
  const r = node(['-e', `
    const S = require(${S}), f = require(${mod('node-fetch')}), { HttpsProxyAgent } = require(${mod('https-proxy-agent')});
    const tell = (id, p) => p.then(() => console.log(id + ' REACHED'), e => console.log(id + ' ' + e.message + ' ' + ((e.cause || {}).message || '')));
    (async () => {
      await tell('direct', f('https://example.com'));
      await tell('proxied', f('https://example.com', { agent: new HttpsProxyAgent('http://127.0.0.1:9') }));
      await tell('builtin', fetch('https://example.com'));
      await tell('bridge', S.installNetworkBridge({ route() {} }));
    })();`], { HTTPS_PROXY: 'http://127.0.0.1:9' });
  for (const id of ['direct', 'proxied', 'builtin', 'bridge']) assert.match(r.out, new RegExp(`^${id} .*LIVE SITE LOCKED`, 'm'));
});

test('LG-004: a pass covers the venues named and no others; a made-up or old one covers none', () => {
  const ask = (pass, codes) => node(['-e', `try { require(${GATE}).requireLive(${JSON.stringify(codes)}); console.log('GO'); } catch (e) { console.log(e.message); }`], { LIVE_SWEEP: pass }).out;
  const id = passFor('ng,louvre');
  assert.match(ask(id, ['louvre', 'ng']), /^GO/);
  assert.match(ask(id, ['louvre', 'rijks']), /not allowed rijks\./);
  assert.match(ask('louvre', ['louvre']), /LOCKED/);
  assert.match(ask('0'.repeat(32), ['louvre']), /LOCKED/);
  const f = path.join(TMP, 'catwatch-live-passes', id + '.json');
  fs.writeFileSync(f, JSON.stringify({ ...JSON.parse(fs.readFileSync(f)), at: Date.now() - 13 * 3600e3 }));
  assert.match(ask(id, ['louvre']), /LOCKED/);
});

test('LG-005: with a pass for one venue, a page of another is refused', () => {
  const r = node(['-e', `require(${S}).safeGoto({}, 'https://example.com', 'rijks').then(() => console.log('REACHED'), e => console.log(e.message));`], { LIVE_SWEEP: passFor('louvre') });
  assert.match(r.out, /not allowed rijks\./);
});

test('LG-006: outside a Claude session (her own terminal) nothing is locked', () => {
  const r = node(['-e', `const g = require(${GATE}); g.requireLive(['moma']); console.log('locked: ' + g.locked);`], { CLAUDECODE: '', CLAUDE_CODE_REMOTE: '' });
  assert.match(r.out, /locked: false/);
});

test('LG-007: she is asked, the museums named; anything else passes without a word', () => {
  const h = hook('cd x && LIVE_SWEEP=louvre node scraper/sweep_prototype.js louvre');
  assert.strictEqual(h.say, 'ask');
  assert.match(h.why, /LIVE READ of the real website: .*Louvre/);
  assert.match(h.command, /^cd x && LIVE_SWEEP=[0-9a-f]{32} node scraper\/sweep_prototype\.js louvre$/);
  assert.strictEqual(hook('node scraper/qc.js run_x').say, 'nothing');
  assert.strictEqual(hook("cat > f <<'EOF'\nLIVE_SWEEP=louvre node x.js\nEOF").say, 'nothing');
  assert.strictEqual(hook('ls /tmp/catwatch-live-passes').say, 'deny');
});

test('LG-008: the monthly routine sweeps unasked: its own two commands, once each, until she writes', () => {
  const START = { text: 'Run the monthly container sweep for the Cat Watch project (GitHub repo x).', kind: 'scheduled' };
  const DONE = { text: '<task-notification>done', kind: 'task-notification' };
  const GO = 'LIVE_SWEEP=container node scraper/sweep_prototype.js';
  const it = { said: [START, DONE], session: 'routine' };
  assert.strictEqual(hook(GO + ' > /tmp/s.txt 2>&1', it).say, 'allow');
  assert.strictEqual(hook(GO + ' --continue', it).say, 'allow');
  assert.strictEqual(hook(GO, it).say, 'ask');
  assert.strictEqual(hook(GO + ' --continue', it).say, 'ask');
  const fresh = { said: [START], session: 'routine2' };
  assert.strictEqual(hook('LIVE_SWEEP=louvre node scraper/sweep_prototype.js louvre', fresh).say, 'ask');
  assert.strictEqual(hook(GO + ' louvre', fresh).say, 'ask');
  assert.strictEqual(hook(GO + ' && node rehearse.js', fresh).say, 'ask');
  assert.strictEqual(hook(GO, { said: [START, { text: 'ok fix the Louvre', kind: 'human' }], session: 'routine3' }).say, 'ask');
  assert.strictEqual(hook(GO).say, 'ask');
});
