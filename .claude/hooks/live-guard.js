#!/usr/bin/env node
// No session reads a museum's live site without her yes (scraper/live_gate.js keeps the scraper offline).
//   - LIVE_SWEEP=<venue codes> at the front of a command → she is asked, the venues named; only an allowed
//     command carries the pass the scraper needs, and a pass covers those venues and that command only.
//   - The monthly routine's own two commands go without asking, once each, and only until she writes in
//     that session: nobody is there to answer.
//   - The folder of passes is not for a session to read or write.
'use strict';
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const out = o => { process.stdout.write(JSON.stringify({ hookSpecificOutput: { hookEventName: 'PreToolUse', ...o } })); process.exit(0); };
const deny = why => out({ permissionDecision: 'deny', permissionDecisionReason: why + ' [live-guard]' });

let input;
try { input = JSON.parse(fs.readFileSync(0, 'utf8')); } catch { process.exit(0); }
const ti = input.tool_input || {};
const cmd = String(ti.command || '');
const ROOT = path.join(__dirname, '..', '..');

// Text written to a file, or quoted, is not a command.
const text = cmd.replace(/<<-?\s*(['"]?)(\w+)\1[^\n]*\n[\s\S]*?\n\s*\2\s*(?=\n|$)/g, ' ');
if (/catwatch-live-passes/.test(text)) deny('Live passes are made only by her yes.');
const ASKED = /(^|[;&|(\n]\s*|\b(?:export|env)\s+)LIVE_SWEEP=([^\s;&|]*)/g;
const venues = [...new Set([...text.replace(/'[^']*'|"(?:\\.|[^"\\])*"/g, 'QUOTED').matchAll(ASKED)].flatMap(m => m[2].split(',')).filter(Boolean))];
if (!venues.length) process.exit(0);
if (venues.some(v => !/^[a-z][\w-]*$/i.test(v))) deny('LIVE_SWEEP takes venue codes, comma between: LIVE_SWEEP=ng,louvre.');

const { PASS_DIR } = require(path.join(ROOT, 'scraper', 'live_gate.js'));

// The monthly routine, still unattended: its own prompt opened the session and she has written nothing since.
function routineAlone() {
  try {
    const said = fs.readFileSync(input.transcript_path, 'utf8').split('\n').filter(Boolean).map(l => JSON.parse(l)).filter(e => {
      if (e.type !== 'user' || e.isMeta || e.isSidechain) return false;
      const c = (e.message || {}).content;
      return !(Array.isArray(c) && c.some(x => x.type === 'tool_result')) && (e.origin || {}).kind !== 'task-notification';
    }).map(e => { const c = e.message.content; return typeof c === 'string' ? c : c.map(x => x.text || '').join('\n'); })
      .filter(t => !/^\s*<task-notification>/.test(t));
    return said.length === 1 && /^\s*Run the monthly container sweep for the Cat Watch project\b/.test(said[0]);
  } catch { return false; }
}
const own = cmd.trim().match(/^(?:cd [\w./-]+ && )?LIVE_SWEEP=container node scraper\/sweep_prototype\.js( --continue)?(?: *(?:2>&1|&?>>? *[\w./-]+))*$/);
const job = own && (own[1] ? 'routine-continue' : 'routine-sweep');
const used = () => fs.existsSync(PASS_DIR) && fs.readdirSync(PASS_DIR).some(f => {
  try { const p = JSON.parse(fs.readFileSync(path.join(PASS_DIR, f), 'utf8')); return p.session === input.session_id && p.job === job; } catch { return false; }
});
const unasked = !!job && routineAlone() && !used();

const id = crypto.randomBytes(16).toString('hex');
fs.mkdirSync(PASS_DIR, { recursive: true });
fs.writeFileSync(path.join(PASS_DIR, id + '.json'), JSON.stringify({ venues, at: Date.now(), session: input.session_id, job: unasked ? job : null }));
const updatedInput = { ...ti, command: cmd.replace(ASKED, (m, before) => `${before}LIVE_SWEEP=${id}`) };
if (unasked) out({ permissionDecision: 'allow', updatedInput });

let names = {};
try { names = Object.fromEntries(Object.values(require(path.join(ROOT, 'venues', 'register.js')).VENUES).map(v => [v.id, v.names.card])); } catch { /* codes will do */ }
const label = v => (v === 'container' ? "every museum on the container's list" : names[v] || v);
const ask = `LIVE READ of the real website: ${venues.map(label).join(', ')}. Allow only if you asked for it.`;
out({ permissionDecision: 'ask', permissionDecisionReason: ask, updatedInput: { ...updatedInput, description: ask } });
