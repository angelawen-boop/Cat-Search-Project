# Publishing the app

- **The number lives in `APP_VERSION` (in the part under `app/` that holds it); the footer prints it with the date.**
  Bump it in the same breath as the change.
- **Her numbering:** whole number for a substantial change, decimal for a small one
  (adding link venues is a decimal: Berlin and Munich were 47.2). **One number per PUBLISH**, never per build.
  Bump it only when a publish is under way — never turn by turn while one
  issue is still being worked on (her ask).
- The file is `Cat_Watch.jsx` — no version number in the name, ever. It is edited in its parts under `app/`
  (`grep -rn` under `app/` finds a piece), then `node build/app_join.js` writes it; never edit it by hand.

**Building is code's job — `node build/build_app.js`**: transpiles, wraps it in
the committed shell (`build/shell_head.html`, `build/shell_tail.html`), proves it
parses, writes `build/dist/index.html`. `--shell-from <saved live page>` says
whether the committed shell still matches.

**To publish, run `node build/build_app.js` and follow what it prints** — nothing
else. **Built on `main` for publishing, it first files the venues waiting in the store into the code**
(docs/restructure.md, "The venue register"): it stops until the session has read the store's `venues/occasional` and the
venue review page's `names` into files (it prints the two reads), then files both into
`venues/register.js`, joins, runs the fact check, and rebuilds the venue review page
(`build/dist/venue_review.html`). **The review page is republished only when it differs from the page last published**
(her decision: no venue step on a publish that changes nothing about venues); the fingerprint of the live one is
`build/venue_review.published`, recorded by `node build/venue_review.js --published` after it is published. When
anything was filed it prints the one-line FYI for her. `--local`: a build to check only, never published, files nothing. Built on `main` it prints the steps for her app; built on `claude/ledger-cloud` it sets the
retired test page's title instead. No read first. A session's first publish is refused as not
viewed — sometimes with a saved copy to read in full first (prove by script that it is an earlier build of this same
page) — then once more as resent unchanged; the next goes through. Later ones go straight through.

## What is live now

**Live: 62.9 in her app** — the card's closing bar: notches at 3, 6 and 12 months, each word under its own notch, the
bar full only past 12 months; a Notes box at the end of a book's form (two lines to start, growing with the text), shown on
the book's card; the book's pop-up as tall as the screen allows, so the form fits without scrolling (`docs/library.md`).

**62.8** — a book's arrow to its exhibition draws only the cards around it, so the page no longer
sits blank mid-turn; an exhibition with two or more books lands on the shelf by Period, all its books outlined
(`docs/library.md`).

**62.7** — the arrow centred on the title's capitals; the same arrow on an owned card goes to its book
on the shelf (Grid, by Bought, the search's book outlined); the Period sort keeps one exhibition's books side by side
(`docs/library.md`).

**62.6** — the arrow's foot exactly on the title's line; the jump lands with the exhibition's card
second on the screen (`docs/library.md`).

**62.5** — a shelf book's arrow goes to its exhibition card; owned cards keep every buy link; the
book card says "$… total" (was "all in"); the shelf shows only the theme chips her books have, plus Ex-themes
(`docs/library.md`).

**62.4** — the purchase form: Price (was Book $); GST "10% on book" / "10% on both", the box showing Book or Both; the card's "$… all in", its book figure carrying its GST; Hard cover and Soft cover on the shelf (`docs/library.md`).

**62.3** — the purchase form: Shipping before GST; GST is "10% on book price" or "10% on book and shipping", with a faint Clear; Soft cover for a paperback on the shelf, the edition list keeping the search's words (`docs/library.md`).

**62.2** — Library covers kept as real JPEG files in the page's file storage (the `assets` capability, declared with the four), the covers held as text moved to files at her first Library opening (`docs/library.md`).

**62.1** — the purchase form's money line: Book $, GST (10% or 15%, added to the total) and Shipping as three equal boxes, the total always at the right (`docs/library.md`).

**62** — the Library (`docs/library.md`): the shelf icon beside the title turns the page over to the
books she owns; Acquired on a card opens the purchase form. Before it, at the same number, the title is "Art Watch" alone, in the big lettering (the "Before it goes out of print"
heading and the small name above it gone); "Watch" in the light-mode red, the same in dark mode (her ask; `title` in the palettes).

**61.3** — Cheim & Read's titles lose the hidden joining marks its pages carry: "Louise Bourgeois:
Spiral", not "Louise Bourgeois : Spiral ," (her decision; `hiddenJoiners`, `docs/add_by_link.md`).

**61.2** — the Closing Window is now every Yes-wanted show closed in the last 12 months (was
3–12); the chips "<6 mos" (closed 0–6 months) and "6-12 mos" (6–12) replace "3+ mos" and "6+ mos", so together they show
exactly the count (her ask). Wanted shows closed over a year have no chip.

**61.1** — tapping the Closing Window count shows exactly the shows it counts (every other filter
cleared, underlined while on; `docs/app.md`, "The counts line").

**61** — assumed dates: a month or season with no day gets an assumed day the app runs on, the card
showing the venue's words and the day (`docs/app.md`, "Assumed dates").

**60.4** — every import (CSV, Links, Pages, Paste) labels its new shows' periods before the review
opens: one bar in the import pop-up from the first page read to the last label, her wording ("Labelling periods… 40 of
90 (batch 2)", and on a refusal "— Claude didn't answer batch 2 (upstream_error). Asking again in 13 seconds."), Cancel
drops the import, Label's line heads the review when not every show was labelled (`docs/periods.md`).

**60.3** — the "Probably not for you" pile headed "Potential quarantines" (`docs/compression.md`). **60.2** — Budapest's
shop shelf and search (`docs/app.md`, "Shop addresses"). **60.1** — Budapest (`mfab`) swept, chip after KHM; a quarantined
show its venue moves stays out (`docs/app.md` §4).

**60** — 59.2's work (`docs/restructure.md`, "Done — the plan to 60"; `docs/app.md`). **59** — the venue register
(`docs/restructure.md`), and the `art-watch-` file names for saved ledgers and safety copies. **58** — one request to
Claude for a whole Links, Pages or Paste import (`docs/add_by_link.md`, `docs/compression.md`).

Every earlier version's decisions live in its area's doc (`docs/app.md`, `docs/add_by_link.md`, `docs/periods.md`,
`docs/catalogue_versions.md`, `docs/scraper.md`); the version-by-version text is in git (`git log -p --
docs/publishing.md`). The search work after 43 is on `parked`, her decision.
