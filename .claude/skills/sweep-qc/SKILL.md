---
name: sweep-qc
description: QC and diagnosis of ONE sweep run, container or home, and the report she works from — the same process for both, before anything is stitched. Used by the monthly-sweep routine for the container's run; use it directly when she says she has pushed her home sweep ("I've pushed the home sweep", "QC the home run"), or asks for any run to be checked.
---

# Sweep QC — one run, container or home

**Her decision: every run is QC'd the same way, and its faults
fixed, before it is stitched.** The container's run gets this from the
monthly-sweep routine; her home run gets it in a session she starts after
pushing it. Stitch and compress come only after both have passed.

**Which run:** the one she names; otherwise `git pull origin main` and take
the newest `scraper/output/run_*` that holds this pile's venues (a home run
holds only met, artic, mad, brit, orsay, morgan, moma, menil, cincinnati).

**Unattended (the monthly routine): no network request** — the log, the notes,
kept pages and her saved pages under `docs/` only. If only the live site can
settle something, name the one page that would.

**With her in the session: check live** (her decision) — read the site's
robots.txt, fetch the page that settles it (moved? layout changed? site down?).
One page per question, never a sweep, never a page already fetched in the
session; save a page a fix is tested on under `docs/<venue>_pages/` (or
`docs/listing_pages/`) with a README line.

**Last run's records first:** read the newest `_2_plan.md` and `_3_close.md`
of this pile in `docs/sweep_records/` (its README). Report on every carried
item — a site put aside, a tentative conclusion, a fix written for this run.

## Steps

1. **QC — `node scraper/qc.js <run>`.** Exit 1 means faulty rows: name each.
   Its second half, **CHANGES SINCE EACH VENUE'S LAST RUN**, is the
   comparison done for you, by address, with the cause read from the run's
   own log and notes. **Its causes are facts — repeat them, never re-guess
   them.** A row it marks `excluded … (log)` was dropped by her decision; a
   `MOVED` row is the same show at a new address; `ADDRESS LEFT` is a show
   the last run had at two addresses, still in at one; `KEPT BY RULE` is the
   lookback rule working; `SAME NAME` is the no-de-duplication rule working;
   `LOST TEXT … (note)` says why. None of these is junk or a fault.
   **`RULE STOPPED` is always a fault**: a row her decision excluded last run is
   back. Check the venue's other NEW rows for the same kind (a newly opened
   display has no earlier exclusion to match).
   **`OPENS AFTER IT CLOSES` is always a fault** (her decision): one of the two dates is wrong and the pair cannot
   say which. With her in the session, open the show's live page and trace where each date came from; unattended,
   name the page. Report which is wrong, why, and the correction; change nothing before her yes. If it cannot be
   settled, say so.
2. **Your job is what the code could not settle:**
   - **Every `UNEXPLAINED` row** and every `EMPTY PAGE` needing a look. For
     each: open the log section for that venue (`grep '\[<venue>\]'` the
     log), the row in the earlier run, and the kept pages
     (`scraper/output/pages_kept/<venue>/`) or saved pages under `docs/`.
     Find the cause. No network request — if only the live site can settle
     it, say exactly which one page would.
   - **The junk check — only the texts a model will read** (her decision;
     `docs/compression.md`, "The junk check"): `node scraper/compress.js <run>
     --to-read` prints them, new shows and changed texts, and nothing else. Read
     each whole. **A fault only if it could mislead the description:** the show's
     own text missing or replaced (audio tour, shop, a curator's biography), or a
     picture caption or another show's text naming artists or works. A credit,
     sponsor, event, hours or "see our guide" line beside good text is left alone
     and not reported. `JUNK?` rows are these same texts: confirm or clear.
     An unchanged text is never checked for junk.
   - **Every `WORSE TEXT` row** is a fault (the last run had more or cleaner
     text): compare the two descriptions and say what was lost.
   - **Read every title, date and note in `sweep.csv`**: broken characters,
     halved or run-together titles, a title that lost its subtitle since the last
     import (the app matches on the whole name: a changed name AND link comes back
     as a New card), a show whose own dates put it before the lookback, a new or
     reopened gallery or wing (never a show, her decision), notes quoting a page
     instead of a match. `docs/venues.md` decisions decide what belongs; a row her decision
     excludes appearing is a fault.
   - The log's TITLES section (titles the page check changed or could not
     complete).

   **Before you call anything a fault, check it against the rule.** Two rows
   are a duplicate only at the SAME address. A row is outside the lookback
   only if its CLOSING date is before 1 July 2024 — no closing date means
   kept. Before you write "probably", "looks like" or "a guess", run the
   check that would settle it; a guess is allowed only when the one thing
   that settles it is the live site, and then you name that page.
   **The report is not finished while any UNEXPLAINED row has no cause.**
3. **Fixes** — in a session she is in, a fix is proposed, she says yes, and
   it is made and tested on her saved pages (`docs/<venue>_pages/`); a fault
   in a run's rows is corrected from its kept pages (`reread_kept.js`), never
   by sweeping again — the container's too: it saves the page of every show in
   the junk check. In the unattended routine, nothing is changed — the
   fix waits in the report.

## Filing — `docs/sweep_records/` (her design; its README)

Three files per run, `<date>_<pile>_1_report.md`, `_2_plan.md`, `_3_close.md`:
the report below; the agreed list once she and the session have been through
every fault; what was done, at the end of the session. Short bullets, the same
words she was given; never rewritten.

**This session files all three, unasked.** Unattended, the monthly routine may
save only sweep output, so overnight the report goes in the run folder as
`report.md`. Once she is in the session, move it to the cabinet as `_1_report.md`,
then write and file `_2_plan.md` and `_3_close.md` as the work reaches them;
commit and push each.

## The report — to her, plain English, short bullets

She works IN this session after reading it, so it must be ready to act on.

- The run folder, and done / done with faults.
- **Changes** — ONE TABLE, grouped by kind (her decision), in QC's own numbered
  order. Column 1: the group's number and heading ("1. New shows"). Column 2:
  that group's short bullets, one per line (`<br>` between them, each starting
  "• "): venue, before → now where the count moved, what changed in a few
  words, and "(Fault N)" where it is one. Skip a group with nothing in it;
  never name unchanged venues.
  1. **New shows**
  2. **Your fixes / decisions now reflected** — rows her decisions excluded,
     and each fix this run was asked to confirm that held.
  3. **Missing shows**
  4. **Changed titles**
  5. **Changed links** — say which card QC expects (a Change card for the
     link, or a New card). Both come from the last run, not her ledger.
  6. **New dates** — a blank date now filled.
  7. **Changed dates**
  8. **Description problems** — worse, lost or missing text, and junk that could
     mislead a description (the junk check).
  9. **Others** — anything that fits none of the above (rows kept by rule,
     refusals and their marker rows, a show losing one of two addresses).
- **Faults** — numbered, each in this shape:
  - **What:** the rows, by title.
  - **Cause:** what you found — **proven** (say from what: log line, note,
    kept page) or **guess** (and the one page that would settle it).
  - **Fix:** the change you propose, and whether it is code, a recipe, or a
    re-sweep (a re-sweep is always hers to call).
- **Carried from last run** — one bullet per item in last run's plan and
  close: back, still out, firmed up, held or failed.
- Last lines: "Say which faults to fix." then the next step: after the
  container run, "Next: your home sweep, then stitch and compress."; after a
  home run, "Next: stitch and compress, once the faults are fixed."

**Only this run's venues.** A container run never mentions a home venue
(met, artic, mad, brit, orsay, morgan, moma, menil, cincinnati — `route: 'local'`), and a home
run never mentions a container venue, even where a script prints it
(`venue_status.js` lists every venue): the two piles must not be confused
(her decision).

Talk TO her ("you"), never about her.
