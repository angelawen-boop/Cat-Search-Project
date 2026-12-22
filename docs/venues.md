# Venues — evidence per venue

**Read this when working a specific venue**, not before. Her decisions per venue are
below; current yields come from `node scraper/venue_status.js`. Listing addresses
live in each recipe in `VENUES` (`sweep_prototype.js`) — the code is the record, not this
file. The original 21 venues' addresses came from the Sweeper Brief
(`Cat_Watch_Sweeper_Brief_v2.docx` beside this file); **those addresses are hers** — changing
one is her call, and a session fetches the exact address, never one built from a pattern.
Full history in git.

---

## Her decisions, per venue

### What the script cannot derive — her decisions, per venue

Judgement about the outside world is not in any file. Her counts are always what
should reach the app.

| Venue | Her decision |
|---|---|
| `va` | Displays excluded — **this venue only** |
| `wallace` | Displays and trails KEPT — **this venue only** |
| `menil` | 7 permanent galleries excluded; "Foyer Installation: …", "… from the Collection", "Recent Acquisitions" excluded — **this venue only**. A show's text stops at its page's "Support" heading (funders, news-release teasers below it); the curator-credit paragraph goes (`docs/menil_pages/`) |
| `tate-modern`, `tate-britain` | Exhibitions only, never collection displays. The "recently opened" page is not an archive and is not fetched |
| `tate-britain` | Ofili excluded, on the venue's own ONGOING label. Turner Prize and the Tate Britain Commission excluded. Past exhibitions from the What's On calendar, 1 Jul 2024 to the day of the run — `expandDateRange`; the whole list read at once and checked against Tate's own total (`TATE_WHOLE`). A series name ("Tate Britain Commission", "Art Now") sits on its own line above the card's heading, so the name is read from the link's label. A session nested under a show is not a show |
| `tate-modern` | **Never its past exhibitions**, though she knows where they are |
| `uffizi` | Headlines kept as titles; undated rows kept. Not shows, never rows: the fashion museum's yearly "new arrangement" and the king's furniture at the Pitti (the palace's own pieces) |
| `artic` | Only `EXHIBITION` and `TICKETED EXHIBITION` — `docs/scraper.md` §13. Bare "from the Collection" and "Film Series" titles excluded; family, named and lent collections KEPT. No note on the card for films or installations; no model judging rows |
| `met` | Recurring series (P.S. Art, Scholastic, crèche, Burdick baseball cards) and every commission series excluded. **Nothing excluded for coming from a collection, a gift or acquisitions** — they can be major |
| `moma` | **Current and upcoming only** — never its past. **Exhibitions only**: the listing's "Installations and projects" section is dropped on the listing, never opened (MM-001–003). Her count: 9 + 5 = 14 |
| `brit` | Current/upcoming asks for **Exhibition AND Experience** — the Bayeux Tapestry is filed as an Experience (BM-012); only `/exhibitions/` pages kept. Past read in the listing's year sections only (a heading is the year a show OPENED); nothing under 2023 opened (BM-013–015). Her count: current + upcoming 5, past 2026 **9**, 2025 **12**, 2024 **10** (*Legion*, closed 23 Jun 2024, out) — **34 rows**, because *Admonitions* is listed under every year at one address and is one row |
| `mam` | Collection displays excluded — "Permanent collection" subtitle and "New acquisitions…"; also the Prix Marcel Duchamp and Oliver Beer's films. Her count: 3 current, 0 upcoming, 13 past |
| `mad` | Nothing excluded. A "[FEATURED EXHIBITION]" badge typed into a name is dropped (Yohan Serfaty). Her count: 2 current, 2 upcoming, 16 past. Musée Nissim de Camondo ignored — closed until 2030 |
| `jacquemart` | Exhibitions only — the card's own tag; operas, costume balls and other events refused |
| `orsay` | **Displays always kept**, "Focus on our collections" included — its collection is deep, like the Met's. **Every off-site show kept.** "Exceptional presentation" kept for now. Parcours, Immersive experience, Invitation dropped, and "New galleries" (new or reopened galleries and wings are never shows, at any venue — no shared label for it, so elsewhere QC looks and a venue that has one gets its own rule); an unseen tag is kept and named. Her count: 13 + 45 = 58 |
| `acq`, `lgd` | **Several galleries, one setup** (her decision; the rule: `docs/scraper.md` §11): Acquavella New York and Palm Beach, Lévy Gorvy Dayan New York and London, listed once on each register entry (`read.places`); a show run in both gets each gallery in brackets, one shared description and the "also shown at" note |
| `mfab` (Museum of Fine Arts, Budapest) | English listing only — shows the Hungarian page alone lists (off-site displays) excluded. Permanent collection rooms excluded. Print-room shows kept. **One sweep back to 1 January 2010, only with her yes for that run** (`--from=2010-01-01 mfab`); every later sweep keeps the usual lookback. Chip "Budapest", cards "Budapest Fine Arts", after KHM, before the Prado. Her count, by the listing's sections: now on 1, past 2026 7, 2025 7, 2024 4 — 19 |
| `lgd` | Chip and cards "Levy" (her decision). New York and London only — Hong Kong partnership shows ("& Wei, Hong Kong") and "LGD Hammer" auctions excluded. One exception to the lookback: *Yves Klein and the Tangible World*, its catalogue only just published — `keepDespiteLookback`, that one address |
| `morgan` | *Collections Spotlight* excluded — a standing rotation, not a show. Past blurbs read off the listing, pages not opened — **unless the listing gives no description; then the page is opened**. A picture caption (`p.small`) is not a description. Her count: current 3, upcoming 5; past 2025-26 **20**, 2024-25 **3**, 2023-24 **8** — 39 |
| `rijks` | Not shows, never rows: the displays changed every six months (*20th-century galleries*; *In the Rijksmuseum print cabinets*, listed under an English or a Dutch address) and the restoration project (*Operation Night Watch*). This venue only, never a shared rule. Everything else kept. Her count, before this: 37. *Asian Pavilion* was pulled by the venue |
| `capo` | **Not count-verified and never will be** — see below. Not shows, never rows: the Mimmo Jodice memorial room; Tosatti's *Damasa* (permanently installed) |
| `brera`, `borghese` | Their single extra row is a marker for a genuinely empty upcoming page |
| `ashmolean` | **Not swept — added by link only** (her decision): `route: 'none'`, recipe kept (naming it still sweeps it); cards under "Occasional" after the Royal Academy, no chip (`names.chip: null`; her decision). When swept: **everything kept** — major, free, displays, past; her count: current 0 major + 4 free, upcoming 2 + 1, past 4 + 13. **Titles:** full name from the page header, ordinary capitals by code (`capsTitles`, `pageTitle`) |
| `cincinnati` | **Special features excluded, at every stage** — never on its current page; later filed in its exhibitions' archive, often at a new address. The sweep reads its Special Features page first and keeps the names (`scraper/output/not_shows/cincinnati.json`, pushed with the runs); a kept name is dropped wherever it turns up. Those closed before the sweep first read that page were written in by hand, each with its evidence. Her count (4 Oct, before this decision): current 2, upcoming 2, past 2026 **4**, 2025 **14**, 2024 **9** — 31. Pages saved by the container, her yes for this venue only |

**Whether displays count is HERS, and varies by venue.** Two venues disagreeing
is the expected state, not a contradiction.

**Capodimonte is closed differently.** Italian only, so checking a row against
the site is uselessly slow. Her decision: import every row unless visibly
mangled, then use the app's URL button and let Chrome translate. So **the `url`
column is the load-bearing field there**, and **the summary must arrive in
English**. `docs/scraper.md` §15.

---

## 1. What a refusal is — read the body, not the status

**A status code is not a diagnosis.** For four days the Met's 429 was recorded
as a data-centre IP block; reading the body showed a Vercel bot checkpoint, and
her laptop proved the IP theory wrong. The cheap check that settled it was a
person opening the site in an ordinary browser.

| Gatekeeper | Looks like | Venues |
|---|---|---|
| Cloudflare managed challenge | 403, `cf-mitigated: challenge`, "Just a moment…" | `artic`, `moma`, `brit`, `orsay`, `morgan` (its "flat block" reading was withdrawn 22 Sep — her browser is shown a check that clears) |
| Vercel Security Checkpoint | 429 | `met` |
| Plain 403 | no challenge | `mad` (container, robots.txt included) |
| Waiting room | 307 | KHM's shop |

- **A challenge is a gate, not a wall**: a real browser passes it. Her line:
  the only thing out of bounds is taking information a site does not
  publish; these are public listings. **Be the thing, don't claim to be it** — a
  real browser with a history passes; a disguised one fails harder.
- **A cached page can hide a gate.** The British Museum's current page once
  answered 200 from Cloudflare's cache (`cf-cache-status: HIT`) while its archive
  was challenged; once the cache expired, it was challenged too.
- **Blank browser profiles are refused; a profile she has browsed in is not**
  (`probe_headed.js`). Never install anything into the seeded profile —
  her own browser, with six extensions, gets the Morgan's check every visit; the
  bare profile gets none (a reading, not a measurement).
- **Pace is the other half:** five pages back to back were all challenged after
  the first, and the judgement followed to the next Cloudflare venue.
- **A 404 means the server answered** — `dellav` was filed as blocked for a day
  while its 404 said the address was wrong. An Italian 404 means "find the new
  site" first; Borghese and the Accademia both moved.
- **Italian sites go down for days** (Borghese, 8–11 Sep, down for her too).
  Confirm across separate days before concluding anything; marker rows make an
  outage read as an outage.

### The container's proxy — findings kept so nobody repeats them

- Chromium's own TLS does not survive the agent proxy for any site (Google
  included) — the tunnel closes after the full greeting is sent. Hence the
  network bridge (`docs/scraper.md` §7).
- `HTTPS_PROXY` is the only supported route; no SOCKS listener. A transparent
  TCP relay and waiting for the Vercel challenge were both tried 11 Sep and
  helped nowhere; the code is on `claude/met-connection-experiments` (abandoned).
- **A raw egress path around the proxy exists. Do not use it or build on it.**
  The proxy's README lists WebSocket upgrades as "report, do not work around".

---

## 2. The headed venues — `brit`, `orsay`, `morgan`, `moma`, `menil`, `cincinnati`, `artic`

All behind Cloudflare, one pacing lane, all swept from her laptop in a visible
Chrome on the seeded profile. `menil` and `cincinnati` were marked headed after
Cloudflare began refusing the container (her decision); both settled headed — each one's first
headed sweep (27 Nov) was clean, every page answered (her decision). `artic` was headless
(clean 15 Oct, refused 17 Dec); made headed (her decision), its first headed sweep (22 Dec) clean, 41 pages.

| Mode | What it is | Runs |
|---|---|---|
| A (`--launch-chrome`) | The sweep launches Chrome on the seeded profile | MoMA stopped at page 19 after 18 clean (27 Sep). d'Orsay 403 at 18 after 17 (29 Sep). British Museum 41 clean (28 Sep). All at 30s |
| **B (default)** | She opens Chrome, warms it up, leaves it open; the sweep attaches | 30 Sep: d'Orsay 54 pages, Morgan 18 (twice), MoMA 25, British Museum 37. No challenge, four venues back to back. 22 Dec: the Morgan stopped after 11 pages and d'Orsay on its first in full runs; d'Orsay clean later alone, as were `artic`, `moma`, `brit`, `cincinnati`; `menil` clean |
| C | Her everyday Chrome and profile | Rejected (`CLAUDE.md` §4.2) |

Mode A's stops can't show whether pages or minutes triggered them. That mode B is
WHY 30 Sep was clean is likely, not proven.

**The runs that count, and what was fixed offline:**

- **d'Orsay** `run_2026-09-30_140401`: 58 of 58 with text (13 + 45); 10 pages
  from those kept 29 Sep.
- **Morgan** `run_2026-09-30_160740`: 39 of 39. The 15:38 run (superseded)
  wrote 8 — the engine dropped rows whose text came off the listing (MP-009/010).
  The re-run re-asked 8 pages: kept pages aren't reused once a venue has written
  a file, even a wrong one. *Giovanni Bellini's "Pietà" Restored*: the listing's
  only text is a caption and photo credit, which is not a description, so its page is opened.
- **MoMA** `run_2026-09-30_162442`: 14 (9 + 5). It opened all 24 listed pages
  because the recipe missed the listing's section headings — fixed
  (MM-001–003). Lost colons (MM-004) and a gallery-closure notice (MM-005)
  corrected offline.
- **British Museum** `run_2026-09-30_165517`: 34. A two-line current name joined
  with a space where the museum writes a colon (`brParts`, BM-016/017), three
  titles corrected offline. Its 28 Sep run (mode A) had *Korea* taking the date
  line (RT-010) and five out-of-cutoff pages opened (BM-013–015).
- **British Museum shop** (separate site, Varnish, not Cloudflare) gave the
  seeded Chrome a 403 on 28 Sep.

**The Morgan's robots.txt** gives `User-agent: *` `Allow: /` with
`Content-Signal: search=yes, use=reference` (it name-blocks `ClaudeBot` and sets
`ai-train=no`). Her use is reference. It returns 403 to us now, so her 30s pace
is its only wait.

---

## 3. The Met

- **Her conclusion:** the Met doesn't block Claude; it dislikes the
  connection type the container is forced to use. **Swept from her laptop.**
- **The archive is one page per year** — the year menu changes the address
  (`/exhibitions/past?year=2025`). Driving the menu returned the same 68 links
  three times. **Check the address bar before automating a click.**
- **Language-switcher links** (`/es/exhibitions/past`…) were collected as rows,
  one given a neighbour's dates; `isOwnListingPage()` now treats them as
  navigation for every venue.
- **`excludeOngoing`** drops permanent displays on the Met's own "Ongoing" label
  (whole line, or the closing side of a range) — the one silent drop, her explicit
  decision, named in the log. Don't copy it to a venue not checked for the
  same wording.
- Summaries: every real exhibition has curatorial text, 612–2,000 characters.
- `collectionapi.metmuseum.org` covers objects, not exhibitions.

---

## 4. Rijksmuseum

- Her count matched exactly (8 Sep): 10 current/upcoming, 14 past in range.
- **Two card layouts:** the past page puts a heading in the link; now-on-view
  wraps only the image, so the title comes from the card.
- **Some English-listing entries link to the DUTCH site** (`/nl/zien-en-doen/…`);
  the recipe accepts both and treats the language switcher as navigation.
- Six date formats; older entries use Dutch `t/m`. No structured data.
- **13 past rows have no closing date — a site limit**, checked one by one.
- *Asian Pavilion* vanished 11 Sep because the venue pulled it (she checked). **A
  disappearing row must be proved, not assumed**: a serial re-run plus a look at
  the live page.
- Four rows' pages return 404: kept, empty summary, noted.

---

## 5. Borghese

- **Exhibitions live at `/en/exhibition/<slug>/`**, not `/mostre/` (that was the
  menu). Listings: current, future (genuinely empty — the marker row), past.
- **Most past shows print their dates only inside the poster image** (22 of 40
  pages; verified on Louise Bourgeois). Those rows are kept, undated and flagged,
  so ~23 decades-old rows survive the lookback. A hard limit.
- **Its consent plugin** (`cmplz-`) broke summaries twice — first stored as text,
  then, with a `cmplz-` class on `<body>`, every paragraph excluded. The ancestor
  walk stops before `<body>`.
- Site moved to `galleriaborghese.cultura.gov.it`; down 8–11 Sep for everyone.
- **Titles typed in capitals everywhere** (her saves, `docs/borghese_pages/`): code writes
  ordinary capitals and turns the name/subtitle full stop into an em dash (her decision;
  `SWEPT_CAPS_TITLES` in `dates.js`, shared with Add by link; BT-001, AL-068). The Italian "e" stays small.

---

## 6. Art Institute of Chicago (`artic`)

Swept from her laptop, headed; the container gets Cloudflare's challenge. Her count
matched on every page (12 Sep).

- **Archive:** `history?year=YYYY`, 20 per page, `&page=2` for the rest. **Year
  pages run January first**, so page two holds the late-2024 shows that pass the
  floor. Year 2023 checked by her: nothing reaches the floor.
- **No card has a heading**; the whole card is the link, read as lines
  (`linkLines`). The title is the first line that is not entirely a badge.
- **Every label it uses** (read by her): `EXHIBITION`, `TICKETED EXHIBITION`,
  `VIDEO INSTALLATION`, `COLLECTION INSTALLATION`, `COLLECTION ROTATION`,
  `SPECIAL LOAN INSTALLATION`, `NOW OPEN`, `CLOSING SOON`, `OPENING SOON`,
  `MEMBERS ONLY`, `FREE`. Only the first two are kept (`docs/scraper.md` §13).
- **Three title defects, all fixed:** a bare `EXHIBITION` badge; the description
  welded to the title (invisible in the CSV); a title broken after a colon — a
  colon promises a continuation, so it is rejoined.

---

## 7. Accademia, Venice (`dellav`)

**Never blocked.** `gallerieaccademia.it/en/` has no listing page; the home page
carries its 1–2 current shows. No upcoming, no archive. The brief's address
404s. **`galleriaaccademiafirenze.it` is a different museum** (Florence) — never
use it for this code.

---

## 8. The brief's addresses — traps and what changed

The Sweeper Brief was written for Chat Claude driving a fetch tool; **the recipes in `VENUES` are
what is swept**, and where they differ from the brief the difference was read off the live site.
A URL the brief repeated across columns means the venue puts all three states on one page.

| Venue | Trap |
|---|---|
| `wallace` | `/whats-on/` is a two-tile hub, not a listing |
| `menil`, `capo` | show pages are SINGULAR (`/exhibition/`, `/mostra/`); the Menil's address was corrected when wired |
| `tate-*` | one shared What's On page; its filters work — `gallery_group` separates the Tates, `event_type` asks for exhibitions; `date_range=past` means "already opened", not an archive. `tate-modern` has no past archive; Tate Britain's past is read from its calendar (her decision) |
| `louvre` | a show's name is the card's title AND subtitle (`postTitle`; the app matches on the whole name). The selector needs the full `/exhibitions/` path or the tabs come in as shows; past years are `?date=YYYY`, at `/en/what-s-on/past-exhibitions`. It turns away a few pages of some sweeps (HTTP 403 or 429), a different few each time, and answers the rest seconds later; its robots.txt asks no wait and its refusals state none. Those pages are asked for once more at the end of the run (`retryAtEnd`) |
| `uffizi` | works (the brief doubted it); the year is in the PATH |
| `brera` | shows are filed under `/en/news/mostra/` |
| `khm` | lazy-loads; mixes permanent collections in; no past archive, so an empty past page is correct |
| `va` | no past archive; South Kensington only |
| `acq` | one page carries all three states; its year-range filter links are navigation (following them reached 1999) |
| `frick` | any `?` query once returned 403 |
| `artic` | the archive is `history?year=` and paginates |
| `brit` | the current page mixes exhibitions with events |
| `moma` | main MoMA only, never PS1 |
| `met` | the brief said older years were unreachable; they are (one page per year, §3) |
| `dellav` | see §7 |

**Not carried over from the brief:** the unlock rule, the greenlight, the hand-brake (the scraper
logs a failure and steps past it), the 12-word cap (superseded by ten, measured) and the file
naming. Its remaining value is as a fallback procedure for venues the scraper cannot reach.

**Anything the project depends on belongs in the repo** — the brief's addresses once existed only
inside a Chat Claude conversation. The one lasting lesson from what that fetch tool could see:
sites that build their pages with JavaScript look empty to a tool that doesn't run it.
