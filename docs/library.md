# Library — purchase tracking

**Her design, being shaped on a mockup; not built in the app.** Mockup: **https://claude.ai/artifact/Uq8btNS2dfc4k7kvstUW94**
(source `docs/library_mockup/`: `index.html`, `data.json` — her 15 Acquired cards and five Wanted ones, read from her cloud
ledger — and `covers/`). Earlier Library designs were dropped (her decision): start from this doc, not git history.

## Her brief

Not a digital library: she enjoys the physical books. A plain record of which books she has, when bought, where from and for
how much, with covers small so she can see at a glance what they are. Nothing glossy, no spending charts, no reading notes.

## Her design so far

- **Where it lives:** the back of the page. A shelf icon (three books, one leaning; weight "C": 22px, 1px line, the app's
  `soft` grey) sits right of the "Art Watch" title, on the title's baseline. Tapping it turns everything UNDER the title
  over, front (exhibitions) to back (Library): a flat swing on the screen's vertical centre line, like a tabletop mirror;
  the title and icon stay still. Each side keeps its scroll place. Reduce-motion: a plain switch.
- **Toolbar on the back:** Load, Save, Light/Dark (Import stays on the front only).
- **Rows:** View — Grid | List. Sort — Period | Bought | Price (total with postage; cheapest first, arrow ↑; tap
  again reverses). Choosing Grid sorts by Bought, newest first; choosing List sorts by Period, oldest first (Byzantine
  before Gothic). Bought is the sort the page opens with. Theme — every theme chip the front has.
- **Grid:** cover thumbnails centred in their spaces, title under, nothing else. Period sort shows the period dividers.
- **List:** no labels (her decision). Book title; venue; "Date bought · $price · where from".
- **One book card** (a pop-up in the app's confirm-box style), opened alike from a cover, a list line or a purchase on an
  exhibition card; Close returns her exactly where she was. Cover and title top-aligned with space between; sections
  Exhibition (its title; "venue · run"), Book (publisher; ISBN; language · binding; only the facts known, no dash
  for a missing one), Bought (two lines: "date · $book price", or "date · $book price · $total shipped" once
  postage is entered; then "where from · New or Second-hand").
- **Edit** is right-aligned at the bottom of the cover-and-title block, level with the foot of the cover, just above
  the line that opens Exhibition (done 7 Dec 2026).
- **Edit turns the card into the form in place.** One form always: Change cover (her photo, shrunk); Edition (the
  versions the catalogue search found, each filling the boxes below, or "+ Add"; the chosen one outlined in the app's
  green with a small tick at the right, never solid black); Title; ISBN (10 or 13 digits with a valid check digit, shown
  `xxx-xxxxxxxxxx`); Publisher and Language on one line; Binding and Condition as two
  drop-downs on one line (real drop-downs: a short list opens just under the field, in the card, never the phone's
  full pop-up; the chosen word has a small tick at the right, not bold); Bought (shown month first, no arrow) and From (plain box, past sellers offered under it as she
  types) on one line; Book $ and Postage $ on the same two columns as the boxes above, Postage giving up room, with "Total $…" on the same line at the right once postage is
  entered. Save, Cancel, Remove.
- **Separators:** a small, light middle dot "·" (the `soft` grey) between pieces of information, never commas and never
  the heavy bullet "•". Dates month first ("Jun 14, 2024") in the Library.
  Money in Australian dollars, shown "$" only.
- **A purchase is its own record tied to an exhibition card** (by the card's `id`): an exhibition can hold several
  (her case: a catalogue plus a small restoration volume from the same show). "Add a book" on an owned exhibition card
  adds one not found by the search. Tapping Acquired on a card opens the form.
- **Left out for now (her decision):** books with no exhibition in Art Watch — to avoid it becoming her whole library;
  she looks again once her exhibition-linked books are in.

## Words on screen awaiting her yes

Grid, List, Period, Bought, Price, Exhibition, Book, Bought, Close, Edit, Change cover, Edition, + Add,
Title, Publisher, ISBN, Language, Binding, Hardcover, Paperback, Condition, New, Second-hand, From, Book $, Postage $,
"Total $…", Save, Cancel, Remove, Add a book, "That ISBN isn't a valid ISBN.", "The book needs a title."

## Not yet discussed — before building

- **Data safety:** purchases and her covers are hers and derivable from nothing, so they live with the ledger (her file
  and the cloud saves, CLAUDE.md §5.1); a sweep Import never touches them; the safety-snapshot comparison counts them.
  Each needs a fixture.
- **Covers in the app:** a page cannot load a picture from another site, so a cover must be saved into the page's store
  (one per document; limits in `docs/scalability.md`) — by a session that fetches it, or by her photo. Whether exported
  ledger files carry covers is undecided. Free cover sources are thin for exhibition catalogues and return placeholder
  "no image" pictures, which must be rejected; the mockup's covers came from Open Library and Amazon's image server.
- **In-app field editing** is on the rejected list (CLAUDE.md §4.2) for exhibition data; purchase data has no source but
  her — confirm the decision does not cover it.
