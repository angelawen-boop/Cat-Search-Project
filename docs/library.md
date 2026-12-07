# Library — purchase tracking

**Live in her app at 62.1 (7 Dec 2026), built from the mockup she approved; covers as picture files built, awaiting her go to publish.** Mockup: **https://claude.ai/artifact/Uq8btNS2dfc4k7kvstUW94**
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
- **Rows:** View — Grid | List. Sort — Period | Bought | Price (total with GST and shipping; cheapest first, arrow ↑; tap
  again reverses). Choosing Grid sorts by Bought, newest first; choosing List sorts by Period, oldest first (Byzantine
  before Gothic). Bought is the sort the page opens with. Theme — every theme chip the front has.
- **Grid:** cover thumbnails centred in their spaces, title under, nothing else. Period sort shows the period dividers.
- **List:** no labels (her decision). Book title; venue; "Date bought · $price · where from".
- **One book card** (a pop-up in the app's confirm-box style), opened from a cover or a list line; Close returns her
  exactly where she was. Cover and title top-aligned with space between; sections
  Exhibition (its title; "venue · run"), Book (publisher; ISBN; language · binding; only the facts known, no dash
  for a missing one), Bought ("date · $book price", or "date · $book price · $total shipped" once
  GST or shipping is entered; then where from; then "Used" on its own line). New and English are assumed and never shown on
  the card (her decision); Used, Hardcover, Paperback and any other language are. In the form Binding starts at
  Hardcover.
- **Edit** is right-aligned at the bottom of the cover-and-title block, level with the foot of the cover, just above
  the line that opens Exhibition (done 7 Dec 2026).
- **Edit turns the card into the form in place.** One form always: Change cover (her photo, shrunk); Edition (the
  versions the catalogue search found, each filling the boxes below, or "+ Add"; the chosen one outlined in the app's
  green with a small tick at the right, never solid black); Title; ISBN (10 or 13 digits with a valid check digit, shown
  `xxx-xxxxxxxxxx`); Publisher and Language on one line; Binding and Condition as two
  drop-downs on one line (real drop-downs: a short list opens just under the field, in the card, never the phone's
  full pop-up; the chosen word has a small tick at the right, not bold); Bought (shown month first, no arrow) and From (a drop-down: "+ Add" first, in the list's own type, for a new seller typed
  in; then Amazon, AbeBooks, Alibris, then her own past sellers; nothing offered as she types) on one line; Book $, Shipping and GST (her words and order, no "$" on the last two) as three equal boxes on one line, GST a drop-down of None, 10% and 15% (None clears an accidental choice), and "Total $…" always at the right, in a space as wide as "Total $000.00" so the boxes never change size under $1,000 (62.1, her ask). The total is book plus shipping, with the chosen GST on both (her decision); the card's "$… shipped" shows once GST or shipping is entered. Shipping is stored as `postage`, GST as `gst` ("", "10" or "15"). On the shelf a paperback is shown "Soft cover" (her ask), in the form, the editions list and the card; the stored value and the exhibition side keep "paperback". Save, Cancel, Remove.
- **Separators:** a small, light middle dot "·" (the `soft` grey) between pieces of information, never commas and never
  the heavy bullet "•". Dates month first ("Jun 14, 2024") in the Library.
  Money in Australian dollars, shown "$" only.
- **Nothing changes on the exhibition side (her decision)** except the trigger: tapping Acquired opens the form, and
  saving it makes the shelf entry. No purchase details and no buttons on the exhibition card.
- **A purchase is its own record tied to an exhibition card** (by the card's `id`), keeping its own copy of the book's
  facts: a later search never changes them. The exhibition's title, venue and dates are read live from the card.
- **A second, different book from the same show** (her case: a catalogue plus a restoration volume): "Add another
  book", right-aligned in the Exhibition section of a shelf book's card opens a blank form — no Edition list, no title — and makes
  a separate entry. The form's "+ Add" stays for "my edition isn't listed".
- **Delete asks first**, on screen ("Permanently delete this book?", Cancel / Confirm, in a small box), then deletes for good. When the last book of an exhibition goes, its card returns
  to Wanted.
- **Turning an owned card to Yes or No asks first** ("Not acquired after all?" / "This book will be hidden from your
  shelf. Tap Acquired again to bring back the entry."; two or more: "These books … bring back the entries.", Cancel /
  Confirm), then hides its books (kept, not deleted); tapping Acquired again
  brings them back with all their details instead of opening a new form.
- **Covers live in the page's store, not in her ledger or its export (her decision)** — the ledger stays text. Lost
  covers are re-fetched by a session from the ISBNs on the shelf. A new purchase shows a blank tile with its title until
  her photo; in the mockup, only the books already owned carry covers, fetched once by a session. The store's limits
  (checked): 100 MB in all, 25,000 items, 256 KB an item; a shrunk cover is about 30–60 KB.
- **Left out for now (her decision):** books with no exhibition in Art Watch — to avoid it becoming her whole library;
  she looks again once her exhibition-linked books are in.

## As built (62)

- **Code:** `app/ledger/library.jsx` (the books, seeding, shelf sort, store of covers), `app/screens/use_library.jsx` (the
  turn, the form, Acquired on a card), `app/screens/library.jsx` (the shelf and the book card). Every word is on the words
  list; she approved the mockup's words as the set to build.
- **Purchases are part of the ledger** (her decision): the document's `books`, in her Export file and every Cloud Save; the
  safety-snapshot comparison counts them. Never covers.
- **Seeding:** a ledger with no `books` (every file and cloud copy from before 62) gets one book per Acquired card on
  Load, from the card's catalogue, id `b-<card id>`.
- **Covers are real picture files (her decision: "REAL PICTURES"):** each cover is a JPEG in the page's own file
  storage (the `assets` capability); the store keeps one record per book, `covers/<book id>` = `{asset: <file id>}`,
  shown from `/_blob/<file id>`. Her photo is shrunk and saved as a JPEG at Save; a replaced or deleted book's old file
  is removed. Never a picture written out as text.
- **Built, not yet published (she said wait):** the first 62 kept covers as text in the store (`{img}`). The covers she
  owned (fetched once by a session from the ISBNs; Venice's Canaletto had none) and her own photos are held that way
  now. At the first Library opening after this build, the page turns each back into its JPEG file, byte for byte, and
  points its record at the file (`coversMove`), never from a read-only copy. **To publish:** declare `assets` with the
  four existing capabilities (declare first — that is itself a republish), then publish the build.
- **In-app editing of purchase details:** her yes; the rejected in-app field editing is for exhibition data only.

## Not yet discussed

- Books with no exhibition in Art Watch (left out for now, above).
