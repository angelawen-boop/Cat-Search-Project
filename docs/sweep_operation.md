# Sweep operation — running the scraper

### Commands

```
node scraper/sweep_prototype.js              everything for this machine
node scraper/sweep_prototype.js ng rijks     named venues only
node scraper/sweep_prototype.js cinci        Cincinnati, by its short name (a recipe's `command`)
node scraper/sweep_prototype.js --continue   finish the newest run
node scraper/sweep_prototype.js --full       home venues back to 1 July 2024, outside the routine
node scraper/sweep_prototype.js --jobs=6     venues at once (default 4)
node scraper/sweep_prototype.js --budget-mins=3   abandon a venue after N min
node scraper/sweep_prototype.js --pace=30    her machine: seconds between pages (default 30)
node scraper/sweep_prototype.js --reread     her machine: ignore pages kept from a cut-short attempt
node scraper/from_saved_pages.js <venue> <listing.mhtml> <page.mhtml> ...   rows from pages she saved, no network
node scraper/stitch.js <run> <run> ...       combine runs into one importable file
node scraper/compress.js <run>               plan, and write the subagent job files
node scraper/compress.js <run> --check       verify the answers before they land
node scraper/compress.js <run> --apply       write sweep_compressed.csv
node scraper/qc.js <run|stitch>              faulty rows + exceptions; exit 1 on a fault
node scraper/sweep_diff.js <run>             each venue vs its last run, by address, causes from the log (qc.js prints it for a run)
node scraper/sweep_log.js [--json]           rebuild the app's freshness dates
node scraper/venue_status.js                 what each venue currently yields
node scraper/quarantine.js FILE              her quarantine copied for the sweep ("Quarantined shows")
node scraper/robots.js [--report]            each site's robots.txt: its wait and off-limits paths
node scraper/compress.js <run> --to-read      the texts a model will read: the junk check's list, asks nothing
node scraper/reread_kept.js <run> <venue> [--write]   a recipe fix applied to the pages that run kept, no network
npm run test:scraper                         scraper tests (npm test: app and scraper)
```

### The live lock — no session reads a museum without her yes (her decision: hard-wired)

A rehearsal once read the live Louvre: it served saved pages, and what it had not saved went to the real site.

- **In a Claude session everything that loads the scraper is offline** (`scraper/live_gate.js`): its browser and its own
  requests reach this machine only. Saved pages and fixtures work as before; an address nobody served fails.
- **The one way out:** `LIVE_SWEEP=<venue codes, comma between>` in front of the command (`container` = the container's
  venues). The hook (`.claude/hooks/live-guard.js`) asks her, naming the museums; her Allow gives that command a pass
  for those venues only. **Use it only when she has asked for that live read** — the question is not a way to ask.
- **The monthly routine** is not asked: its sweep and its `--continue`, once each, and only until she writes in that session.
- **Her own terminal** is untouched. **Not covered:** a request made without the scraper (`curl`, Parallel).

`live_gate.test.js`, LG-001 to LG-009; proven by `build/proofs/live_gate.proof.js`.

### The files

| File | What it is |
|---|---|
| `sweep_prototype.js` | The real scraper. Playwright + Chromium |
| `dates.js` | THE date reader — the app gets it when `node build/app_join.js` joins the page (with compression's rules); `app_join.js --check`, which the tests run, fails if the page is behind |
| `compress.js` / `compress_cli.js` | Raw text → the summary she reads |
| `qc.js` | Exceptions report **and the gate in front of her import file**. A faulty row (no title, no venue code) BLOCKS `--apply`; an exception warns and never acts |
| `sweep_log.js`, `venue_status.js` | Freshness drawer rebuilt from disk; CLAUDE.md §2.1's printed venue status |
| `reread_kept.js` | **A fault in a sweep's rows is fixed from the pages it kept, never by sweeping again** (her decision). Prints every changed field; `--write` corrects the run, `swept_at` kept |
| `from_saved_pages.js` | A venue's real recipe over `.mhtml` pages she saved, no network |
| `page_keep.js`, `robots.js` | Pages kept as read; each site's robots.txt |
| `probe_headed.js` | Opens the seeded Chrome (`open`); paced, stops at the first check that will not clear, saves each page it reads |
| `show_tags.js`, `probe_pagination.js`, `inspect_listing.js`, `probe_access.js`, `data_probe.js` | Read-only diagnostics. Only `data_probe.js` asks the real question (title, dates, text); `reach_probe.js` is reachability only |
| `probe_morgan.js`, `sweep_fetch.js` | Superseded — kept as the record, do not run or develop |

**`stitch.js` chooses NOTHING** — her design. It picks no winner, drops no marker
rows, notices no duplicates; order cannot change its result. A venue swept on
both machines arriving twice is the POINT: the app folds them where she sees it.

### A run is a directory, not a file

```
scraper/output/run_2026-09-10_183045/
    ng.csv  rijks.csv  acq.csv     one file per venue
    sweep.csv                      all of them
    log_<stamp>.txt                one per invocation
```

- **A venue file is written only once that venue finishes** — a dead run leaves
  no half venue. **Re-running a venue overwrites its own file.**
- **`--continue` needs no stored state**: what remains is which venues have no
  file yet.
- **`sweep.csv` is rebuilt from the venue files at the end of every run.**
- Timestamps are **Sydney time**, fixed to that zone.
- **Old runs are archived at start-up, never deleted.** Never moved: the newest
  10, anything holding a compressed CSV (compression's memory), any run with 16+
  venue files. **Requiring `sweep_prototype.js` runs this tidy** — commit the
  move, never undo it by hand.
- **Runs are committed, not gitignored.** The container is temporary.
- **Pushing a laptop run:** `git add scraper/output` (the whole folder — the tidy
  may have moved old runs), commit, `git pull --rebase`, push.

### Who sweeps what — in code, not a habit

`machineVenues()` decides (`machineOf()` for one venue); the machine is worked out from the proxy (present in
the container, absent on her laptop); `--home` / `--container` force it; the run
announces which it thinks it is. **Each venue's recipe is the one record of its machine:**
`route: 'local'` her laptop, `route: 'none'` neither (the Ashmolean, added by link only — her decision),
nothing the container. `node scraper/venue_status.js` prints who sweeps what. **Moving a venue is a change
to its recipe and nothing else** — no test, list or doc names who sweeps where (`routing.test.js`; the
one-place check refuses a typed-out copy). Naming venues by hand overrides it, and says so in the log.

- **A venue can move to her laptop for a trial** and move back if the trial
  fails. (A "clean sweep first" rule was recorded as hers; she never made it.)
- **The two machines never sweep the same venue** — doubling what a
  rate-limited venue sees turns a working venue into a blocked one.

### Headed venues — `moma`, `brit`, `morgan`, `orsay`, `menil`, `cincinnati`, `artic`

**`headed: true`: on her machine the venue is swept in a visible Google Chrome
on the profile `probe_headed.js open` seeds**, paced; never headless there,
never on an unseeded profile. The container never sweeps it (her decision).
`probe_headed.js open` lists every headed venue's listing page, read from the recipes.
Design: the HEADED block in `sweep_prototype.js`; `pacing.test.js` H-001 to H-010.

**Three modes — never blur them:**
- **B — THE DEFAULT (her decision).** She opens Chrome, warms it up,
  LEAVES IT OPEN; the sweep attaches and works in a tab of its own, closing only
  its own tabs. No Chrome open → nothing asked, the run says so; never falls
  back to A. **All seven have run clean this way**, though a bot check can still come (below).
- **A — `--launch-chrome`.** The sweep launches Chrome, which announces it is
  driven by a program. Stopped part-way at MoMA and d'Orsay; kept, not default.
- **C — her everyday Chrome and profile. Rejected** (§4.2).

**Two batches, then the headless venues (her decision).** Each recipe's `batch` and `turn` hold the order: the Morgan,
d'Orsay; then the Art Institute, Menil, MoMA, British Museum, Cincinnati; then the Met and Arts Décoratifs side by side.
One command runs it all. A batch starts only when EVERY one of its tabs is open and past any bot check (`readyBatch`,
all or none); before the second the run waits for her to warm it and press Enter.

**Her steps for a home sweep:**
1. `git pull --no-rebase --no-edit`.
2. `node scraper/probe_headed.js open`; warm the first batch, a tab each, a couple of exhibitions; **LEAVE IT OPEN**.
3. `node scraper/sweep_prototype.js`. When it asks, warm the second batch in the same Chrome and press Enter.
4. It ends with ALL DONE, or NOT DONE naming each venue, why, and the command that finishes them. Then push the run (above).

**Sizes at 30s:** brit ~37 pages, orsay ~64, morgan 18, moma 15, menil 28, cincinnati 20 (routine sweeps).

**Her decisions:** never split one venue across days, and no slower pace.

### Pacing — her machine only (her approval)

**The limit belongs to the gatekeeper, not the venue.** On her machine every
venue is paced in **lanes by gatekeeper, read off the reply** (never typed in;
kept in the run's `pacing.json`): one venue at a time per lane, ~30s varied
between pages, counted from when the last page finished (P-005b), lanes side by side. Design: the PACING block;
P-001 to P-010, PC-001 to PC-013.

**A refusal or bot check stops that venue only** — no retry, the next one goes on, and no waiting period follows (her
decision). It replaced stopping every venue behind the gatekeeper for a day: refusals have not spread. After the Morgan
refused (22 Dec), Menil ran clean 11 minutes later; after d'Orsay refused, four others ran clean the same day; 27 Nov
the same. The one spread seen (22 Sep) was unpaced, in a Chrome the sweep launched. **A refused venue is never
written**, on its first page or later, so `--continue` redoes it.

**Why a bot check comes is not known.** Ruled out on 22 Dec: a stale warm-up (d'Orsay refused with a Cloudflare pass 21
seconds old), page count, pace. Waiting for a check to clear failed four times of four (22 Sep, a launched Chrome);
untried in the Chrome she opens.

**Pages kept.** Every exhibition page read is kept (`output/pages_kept/<venue>/`),
so a venue cut short asks next time only for what is missing. Not reused once
the venue has written a file, after 14 days, or with `--reread`. Her machine:
always. **Container: reused only for a recipe with `keepPages: true`** — a site that drops
out or blocks part-way more than once (her decision). **Its other venues' pages are saved, never reused**
(`pageSaveFor`, her decision), so a fault in a text is corrected without reading the museum again; only the pages
of shows that need a description are left (`compress.js <run> --to-read --prune-pages`), or they bloat every clone. Fixtures never keep or
reuse. `page_keep.js`, `pageKeepFor`; KP-001 to KP-021. If they still grow too big: a separate repo for them.

### What each site asks — robots.txt, both machines

**Every sweep obeys each site's robots.txt** (`robots.js`): pages at least its
stated wait apart, counted from when the last page finished (RB-016); an off-limits address never asked for — a marker row says
why. Kept in `scraper/robots/`, re-read after a week. Waits do not count against
a venue's budget. Fixtures and probes never read it.
`node scraper/robots.js --report` prints each site's wait and paths.

- **The one exception:** the British Museum's past page, allowed by its file only
  with a trailing slash its own links omit — **allowed by her decision**
  (`robotsAllow`, that one address; RB-021/022).
- **No default wait on top of robots.txt in the container** — her decision,
  no problem seen in container sweeps.
- **The Louvre's failed pages are asked for once more, when every other venue is done** (her decision; `retryAtEnd`,
  the container only): list pages first, then the shows they bring and the show pages that failed. No wait added:
  it has rested while the others finished. A dead link is not asked again, nor any page already read. Its file is
  written before the retry, so a run cut short leaves the refusals marked; `--continue` does not retry them.
  `holdForRetry`, `retryHeld`; N27-19 to 24.

### The network bridge — what it reuses and logs

Why it exists, and the path around the proxy never to use: `docs/scraper.md` §7.

- **It reuses program files and stylesheets the site lets be kept**, once per
  worker, as a browser does (her go-ahead); never the page itself or live
  data. `reusableFile`; BR-001 to BR-014. Container only.
- **It logs who answered**: each venue's first reply and every refusal carry a
  `reply labels` line (`replyLabels`; BR-015 to BR-017). A timeout says whether
  the page itself arrived and which files were outstanding (`stallReport`;
  ST-001/002).

### Then hand her the file — she must never have to ask

**Before sending, read the run summary's TITLES list** — every title the page
check (`titleFromPage`) changed, and every name it could not complete.

Send `sweep_compressed.csv` with the file-sending tool as soon as compression
finishes, saying how many rows and how many summaries were reused versus written.
**One file only** — never `sweep.csv`, which holds raw text. **If compression has
not been run, the run is not finished.** Run the file through the app's intake
and READ the cards before sending (§4.1).

### Routine and full sweeps — home venues (her decision)

**A home sweep is routine unless `--full`.** Listings are read back to 1 July 2024, but only
shows on, upcoming, undated, or closed in the 6 months before the sweep date are opened and
written; older ones are not swept, even if never read before. `--full` (her call, now and then)
reads all. The run's `window.json` records each routine venue's window; QC, `sweep_diff.js` and
`venue_status.js` count a venue's older shows from earlier runs, so 200 + 3 new reads 203.
`routine_window.js`; RW-001 to RW-010. Proven live on MAD: 8 pages of 22, count held at 22.
The container always reads in full (her decision; why: `docs/import_csv.md`). Pace stays at 30s.

### Quarantined shows — not swept again (her decision)

**A show at an address in her quarantine is not opened and not written**, on either machine, `--full` included. The
listing is still read; each one left out is named in the log, and QC gives that as its cause (never a missing show).
Matched on venue + address only (`scraper/quarantine.js`): a show at a new address is swept, and the app settles it
(`docs/app.md` §4). `quarantine_skip.js`, QS-01 to 10.

**The sweep reads a copy, `scraper/output/quarantine.json`**, because the list lives in her app's store. Before a sweep,
a session reads the store's `quarantine/rows` (read only), saves the reply to a file and runs
`node scraper/quarantine.js FILE`. The monthly routine does it first; her laptop gets it with `git pull`. An old copy
costs only a few pages: newer quarantines are swept and stopped at import. A show she takes out of quarantine is swept
again from the next copy.

## The monthly routine

**She sweeps no more than once a month.** The container's half runs itself:
the "Monthly container sweep" routine, the 5th, ~2am Sydney, follows
`.claude/skills/monthly-sweep/SKILL.md` — sweep, QC, push, report; anything
needing a re-sweep or a code change waits for her. She reviews it with a session (live checks
allowed while she is in it) while her home sweep runs; then stitch, compress, import **one file**
(her decision). **Every run's reports are filed in
`docs/sweep_records/`** — the run's report, the agreed plan, the session's close (its README).
**Every run — container and home — goes through `.claude/skills/sweep-qc/`
and has its faults fixed before anything is stitched** (her decision):
the routine runs it on its own run; she starts a session for her home run.
**The routine has the repo attached** (her setting) — without it the
session clones read-only and cannot push. It sweeps only the container's venues;
its report never names a home venue (her decision).
**The report's Changes are grouped by kind, not by venue (her decision)** so she
sees at a glance what kind of trouble a run has: new shows, your fixes/decisions
reflected, missing shows, changed titles, changed links, new dates, changed dates,
description problems, others — one table, heading and number in column 1, bullets in
column 2. `sweep_diff.js` (`groupChanges`) does
the grouping; the same report for container and home runs; unchanged venues
are not named.
