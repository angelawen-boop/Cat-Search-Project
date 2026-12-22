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

**Live: 63.1 in her app** — a new show with a quarantined show's name, where dates cannot settle whether it is that show,
goes in Potential quarantines, pre-set to Never add (`docs/app.md` §4).
Also at 63.1: December's date-reader fixes reach Links, Pages and Paste.

**63** — returned books (`docs/library.md`, "Returned books"): a Returned tick on a book's card; a
returned book stays on the shelf, faint in Grid and List, with a rose stamp; the shelf's Owned / All / Returned button;
the exhibition card follows its books (only returned books turn an Acquired card to No) and keeps its arrow to them.
Also at 63, the build re-took the summary examples from the scraper, which had drifted (AL-094b).

**62.10** — the Library's Period sort is the front's own (`periodCompare`), so both views put the
same shows in the same order, by the art's year inside a period (her decision: one order).

**62.9** — the card's closing bar: notches at 3, 6 and 12 months, each word under its own notch, the
bar full only past 12 months; a Notes box at the end of a book's form (two lines to start, growing with the text), shown on
the book's card; the book's pop-up as tall as the screen allows, so the form fits without scrolling (`docs/app.md`,
"Screen decisions"; `docs/library.md`).

**62.7–62.8** — the arrow centred on the title's capitals; the same arrow on an owned card goes to its book on the
shelf (Grid, by Bought, the search's book outlined; two or more books by Period, all outlined); the Period sort keeps
one exhibition's books side by side; the arrow to an exhibition draws only the cards around it, so the page no longer
sits blank mid-turn (`docs/library.md`).

**62–62.6 — the Library** (`docs/library.md`): the shelf icon beside the title turns the page over to the books she
owns, and Acquired on a card opens the purchase form (62); covers as real JPEG files in the page's file storage, the
`assets` capability declared with the four (62.2); the form's Price, Shipping and GST boxes and Hard cover / Soft cover
(62.1–62.4); a shelf book's arrow to its exhibition card, owned cards keeping every buy link, "$… total" (was "all in"),
the shelf's own theme chips (62.5–62.6). Also at 62, the title is "Art Watch" alone, in the big lettering (the "Before
it goes out of print" heading and the small name above it gone); "Watch" in the light-mode red, the same in dark mode
(her ask; `title` in the palettes).

**61–61.3** — assumed dates (61; `docs/app.md`, "Assumed dates"); tapping the Closing Window count shows exactly the
shows it counts (61.1); the Closing Window is every Yes-wanted show closed in the last 12 months, its chips "<6 mos" and
"6-12 mos" (61.2, her ask; `docs/app.md`, "The counts line"); Cheim & Read's hidden joining marks dropped (61.3, her
decision; `hiddenJoiners`, `docs/add_by_link.md`).

**60–60.4** — 59.2's work (60; `docs/restructure.md`, "Done — the plan to 60"); Budapest (`mfab`) swept, chip after KHM,
and a quarantined show its venue moves stays out (60.1; `docs/app.md` §4); Budapest's shop shelf and search (60.2;
`docs/app.md`, "Shop addresses"); the "Probably not for you" pile headed "Potential quarantines" (60.3;
`docs/compression.md`); every import labels its new shows' periods before the review opens, one bar in the import pop-up
(60.4; `docs/periods.md`). **59** — the venue register (`docs/restructure.md`), and the `art-watch-` file names for saved
ledgers and safety copies. **58** — one request to Claude for a whole Links, Pages or Paste import (`docs/add_by_link.md`,
`docs/compression.md`).

Every earlier version's decisions live in its area's doc (`docs/app.md`, `docs/add_by_link.md`, `docs/periods.md`,
`docs/catalogue_versions.md`, `docs/scraper.md`); the version-by-version text is in git (`git log -p --
docs/publishing.md`). The search work after 43 is on `parked`, her decision.
