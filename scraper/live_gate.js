/**
 * live_gate.js — no session reads a museum's live site without her yes (her decision: hard-wired;
 * docs/sweep_operation.md, "The live lock").
 *
 * In a Claude session, any program that loads the scraper is offline: its browser and its own requests can
 * reach this machine only. Saved pages still work; an address a rehearsal did not serve fails instead of
 * going to the museum. The one way out is a pass, made by the hook .claude/hooks/live-guard.js for a command
 * written LIVE_SWEEP=<venue codes> …, which she is asked about; it covers the venues named and no others.
 * Her own terminal has no Claude session in it, so nothing changes there.
 */
'use strict';
const fs = require('fs');
const os = require('os');
const net = require('net');
const path = require('path');

const PASS_DIR = path.join(os.tmpdir(), 'catwatch-live-passes');
const PASS_HOURS = 12;
const HOW = 'Work from saved pages. If she has asked for a live read, put LIVE_SWEEP=<venue codes, comma between> in front of the command: she is asked to allow it.';

const inSession = (env = process.env) => !!(env.CLAUDECODE || env.CLAUDE_CODE_REMOTE);

// The venues this command's pass names, or null with no pass.
function passVenues(env = process.env) {
  const id = String(env.LIVE_SWEEP || '');
  if (!/^[0-9a-f]{32}$/.test(id)) return null;
  try {
    const p = JSON.parse(fs.readFileSync(path.join(PASS_DIR, id + '.json'), 'utf8'));
    return Date.now() - p.at < PASS_HOURS * 3600e3 ? p.venues : null;
  } catch { return null; }
}

const venues = passVenues();
const locked = inSession() && !venues;

const LOCAL = /^(localhost|127\.\d+\.\d+\.\d+|::1)$/;
const proxyPorts = Object.entries(process.env).filter(([k]) => /proxy/i.test(k))
  .map(([, v]) => { try { return Number(new URL(v).port); } catch { return 0; } }).filter(Boolean);

let shut = false;
/** Take this process, and every browser it launches, offline. Nothing to do outside a session or with a pass. */
function lock(chromium) {
  if (!locked || shut) return;
  shut = true;
  const connect = net.Socket.prototype.connect;
  net.Socket.prototype.connect = function (...args) {
    const o = Array.isArray(args[0]) ? args[0][0] : args[0];
    const opt = o && typeof o === 'object' ? o : { port: o, host: typeof args[1] === 'string' ? args[1] : undefined };
    if (!opt.path && (!LOCAL.test(opt.host || 'localhost') || proxyPorts.includes(Number(opt.port)))) {
      process.nextTick(() => this.destroy(new Error('LIVE SITE LOCKED — not asked for. ' + HOW)));
      return this;
    }
    return connect.apply(this, args);
  };
  if (!chromium) return;
  // A proxy nobody listens on: pages a test or rehearsal serves are answered before it.
  const offline = ['--proxy-server=http://127.0.0.1:9', '--proxy-bypass-list=localhost;127.0.0.1'];
  for (const [name, at] of [['launch', 0], ['launchPersistentContext', 1]]) {
    const open = chromium[name].bind(chromium);
    chromium[name] = (...a) => { a[at] = { ...a[at], args: [...((a[at] || {}).args || []), ...offline] }; return open(...a); };
  }
  // A Chrome already open is online, so the program's requests in it are stopped one by one.
  const attach = chromium.connectOverCDP.bind(chromium);
  chromium.connectOverCDP = async (...a) => {
    const browser = await attach(...a);
    for (const c of browser.contexts()) await c.route(u => /^https?:$/.test(u.protocol) && !LOCAL.test(u.hostname), r => r.abort().catch(() => {}));
    return browser;
  };
}

/** Throws unless every one of these venues may be read. `covers(named, code)`: does a name on the pass mean this venue? */
function requireLive(codes, covers = (named, code) => named === code) {
  if (!inSession()) return;
  const no = codes.filter(c => !(venues || []).some(v => covers(v, c)));
  if (!venues || no.length) throw new Error(`LIVE SITE LOCKED — she has not allowed ${no.join(', ') || 'this'}. Nothing was asked of any museum. ${HOW}`);
}

module.exports = { PASS_DIR, HOW, inSession, passVenues, lock, requireLive, locked };
