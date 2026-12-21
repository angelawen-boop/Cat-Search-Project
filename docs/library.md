# Library — purchase tracking

**Live in her app at 62.9, built from the mockup she approved; returned books at 63.** Mockup: **https://claude.ai/artifact/Uq8btNS2dfc4k7kvstUW94**
(source `docs/library_mockup/`: `index.html`, `data.json` — her 15 Acquired cards and five Wanted ones, read from her cloud
ledger — and `covers/`); the arrow's mockup is `docs/library_jump_mockup/` (below). Earlier Library designs were dropped
(her decision): start from this doc, not git history.

## Her brief

Not a digital library: she enjoys the physical books. A plain record of which books she has, when bought, where from and for
how much, with covers small so she can see at a glance what they are. Nothing glossy, no spending charts. A free Notes box on each book (her ask).

## Her design

- **Where it lives:** the back of the page. A shelf icon (three books, one leaning; weight "C": 22px, 1px line, the app's
  `soft` grey) sits right of the "Art Watch" title, on the title's baseline. Tapping it turns everything UNDER the title
  over, front (exhibitions) to back (Library): a flat swing on the screen's vertical centre line, like a tabletop mirror;
  the title and icon stay still. Each side keeps its scroll place. Reduce-motion: a plain switch.
- **Toolbar on the back:** Load, Save, Light/Dark (Import stays on the front only).
- **Rows:** View — Grid | List. Sort — Period | Bought | Price (total with GST and shipping; cheapest first, arrow ↑; tap
  again reverses). Choosing Grid sorts by Bought, newest first; choosing List sorts by Period, oldest first (Byzantine
  before Gothic), in exactly the front's Period order (one shared sort, her decision). Bought is the sort the page opens with. Theme — every theme chip the front has.
- **Grid:** cover thumbnails centred in their spaces, title under, nothing else. Period sort shows the period dividers.
- **List:** no labels (her decision). Book title; venue; "Date bought · $price · where from".
- **One book card** (a pop-up in the app's confirm-box style), opened from a cover or a list line; Close returns her
  exactly where she was. Cover and title top-aligned with space between; sections
  Exhibition (its title; "venue · run"), Book (publisher; ISBN; language · binding; only the facts known, no dash
  for a missing one), Bought ("date · $book price", or "date · $book price with its GST · $total total" once
  GST or shipping is entered; then where from; then "Used" on its own line); Notes after Bought, under the same light
  line, only when there are notes. New and English are assumed and never shown on the card (her decision); Used, Hard
  cover, Soft cover and any other language are.
- **Edit** is right-aligned at the bottom of the cover-and-title block, level with the foot of the cover, just above
  the line that opens Exhibition.
- **Edit turns the card into the form in place** — one form always, as tall as the screen allows so it fits without
  scrolling, top to bottom:
  - Change cover (her photo, shrunk).
  - **Edition:** the versions the catalogue search found, each filling the boxes below, or "+ Add"; the chosen one
    outlined in the app's green with a small tick at the right, never solid black. It keeps the search's own words
    ("Hardcover", "Paperback"), so the two never fall out of step (her decision).
  - Title; ISBN (10 or 13 digits with a valid check digit, shown `xxx-xxxxxxxxxx`).
  - Publisher and Language on one line; Binding and Condition as two real drop-downs on one line (a short list opens
    just under the field, in the card, never the phone's full pop-up; the chosen word has a small tick at the right,
    not bold). **Binding says "Hard cover" and "Soft cover"** (her ask), in the form and on the card; it starts at Hard
    cover, and picking a paperback edition sets Soft cover.
  - Bought (shown month first, no arrow) and From on one line. From is a drop-down: "+ Add" first, in the list's own
    type, for a new seller typed in; then Amazon, AbeBooks, Alibris, then her own past sellers; nothing offered as she
    types.
  - **Price, Shipping and GST** (her words and order): three equal boxes on one line, "Total $…" always at the right in
    a space as wide as "Total $000.00", so the boxes never change size under $1,000. GST (her ask — sellers charge it
    differently) is a drop-down opening upward: a faint "Clear" first (empties the choice), then "10% on book" and "10%
    on both"; once chosen the box shows "Book" or "Both" (her wording). Stored as `gst` ("", "book" or "all"; an older
    "10"/"15" counts as that percentage on both) and `postage`.
  - **Notes** last (her ask): a box two lines tall to start, the text wrapping and the box growing with it (`notes`).
  - Save, Cancel, Remove.
- **The card's Bought line once GST or shipping is entered:** "date · $book · $total total" (her wording), the book
  figure carrying its 10% GST whenever GST is chosen (her decision: $30.02 → $33.02; with GST on both, $43.31 total).
- **Separators:** a small, light middle dot "·" (the `soft` grey) between pieces of information, never commas and never
  the heavy bullet "•". Dates month first ("Jun 14, 2024") in the Library.
  Money in Australian dollars, shown "$" only.
- **Nothing changes on the exhibition side (her decision)** except the trigger: tapping Acquired opens the form, and
  saving it makes the shelf entry. No purchase details and no buttons on the exhibition card; an owned card keeps
  every buy link (her ask, below).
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

## As built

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
- **Covers still held as text (pending):** 62 kept covers as text in the store (`{img}`) — the covers she owned
  (fetched once by a session from the ISBNs; Venice's Canaletto had none) and her own photos. At her first Library
  opening on 62.2 or later, the page turns each back into its JPEG file, byte for byte, and points its record at the
  file (`coversMove`), never from a read-only copy. Her app declares `assets` with the four other capabilities.
- **In-app editing of purchase details:** her yes; the rejected in-app field editing is for exhibition data only.

## Go to the exhibition and back, and shop links on owned cards

- **Go to the exhibition (her design):** an arrow going into a card (her pick, "C", of four tried on the mockup
  https://claude.ai/artifact/Wb6xwADgyvji6DU6U5xoef, source `docs/library_jump_mockup/`) at the right of the book
  card's Exhibition section, its foot on the title's first line, centred on its capitals (her ask: set on the baseline
  it looked raised); the title wraps beside it; venue and run each on their own line. Tapped: the card closes, a filter
  hiding the exhibition is cleared, the page turns and lands with its card second on the screen, the card before it at
  the top (her ask; a tall card before it gives way so the card is never below the middle; first in the list, it is at
  the top), outlined briefly in the app's green.
  - Only a few cards around it are drawn, the rest a few dozen at a time as she scrolls either way, the card she is
    looking at held still; Return to top starts the list again from its top. Drawing every card above it held the page
    blank mid-turn (her video).
  - The card's place is measured with the page laid flat; measured mid-turn it lands in the wrong place.
  - `goToExhibition` (App), `turn(land)` (`use_library.jsx`), `drawAround` (`use_list_drawing.jsx`), `GoIcon`.
- **Back to the book (her design):** the same arrow, same size, on an owned card that has a book on the shelf, at
  the right of the Want-the-catalogue row (Catalogue keeps its place: beside the arrow it sits in a box taking the rest
  of its line). Tapped: the shelf turns up in Grid; a theme chip hiding the book is turned off; it lands with the
  book's row second on the screen, outlined a little outside its cover and title. One book: by Bought, newest first.
  Two or more (her decision): by Period, where one show's books sit together, all of them outlined (by Bought
  they can sit too far apart for one screen). The shelf stays in that sort until she changes it. `goToBook`,
  `goShelf`, `shelfIds`.
- **Period sort is the front's Period sort** (her decision: one order, both views; `periodCompare`) and keeps one
  exhibition's books side by side (her ask; `shelfBooks`). Bought and Price keep each
  book in its own place.
- **Owned cards keep every buy link (her ask):** an Acquired card shows the same links (Amazon, AbeBooks…) as an
  unbought one, to watch the price.
- **The shelf's theme chips** are only the themes her books have, plus Ex-themes always (her ask); a chip that is on
  stays until she turns it off (`shelfThemes`).

## Returned books (her design, live at 63)

A book she sends back stays as a record: price, seller, notes (why it went back), tied to its exhibition. Mockup:
https://claude.ai/artifact/HrP8ju3Vwee4HLN4aFtwS7 (built from the app's own shelf code and her books).

- **Marking:** a tick at the right of the book card's Bought section, on its first line, "Returned" in Add another
  book's type in grey (her decision: an exception, so a tick, not a drop-down in the form). No question asked;
  unticking undoes it. Stored as `returned: true` on the book; every earlier book reads as owned. The Bought section
  always shows, holding the tick alone when it has nothing else.
- **The stamp:** the Owned stamp's shape and type, saying Returned, in rose (`returned`, `returnedBg` in the palettes;
  her pick of three, as Owned's purple would read as owned), 15% see-through (`RETURNED_STAMP_SEE`). Grid: on the
  cover's top-right corner. List: the line's top-right corner, the title wrapping beside it. Book card: the line under
  the title, its right edge on Edit's.
- **Fainter:** a returned book's cover and words at a dismissed card's 0.55 in Grid and List (`RETURNED_FAINT`); the
  stamp is not faded. The book card shows as an owned book's, never fainter (her decision: it looked blurred).
- **The shelf's button:** Owned (to start) → All → Returned → Owned, one tap each (`SHELF_SHOWS`, `bookShows`), at the
  toolbar's right with Light/Dark beside it, Load and Save at the left; as wide as its longest word. Kept as she left
  it when she turns the page. The theme chips are those of the books showing.
- **The exhibition card follows its books** (`acquiringAfter`, her decision): any book she owns keeps it Acquired; an
  Acquired card left with only returned books becomes No (ticking, or deleting its last owned book); with no books at
  all, Wanted, as before; a card not Acquired changes only when an owned book comes onto it (saving a new book, or
  unticking). Her softcover-then-hardcover case: tick the softcover, the card goes to No, she taps Yes, then Acquired
  when the hardcover comes (a fresh form, with the editions); entering the hardcover first leaves the card Acquired.
- **The arrows:** a card has the arrow to its books whenever it has any on the shelf, returned ones included, so No
  with an arrow means bought and sent back. It lands on the books the button shows (one: Bought; two or more:
  Period, all outlined); when it shows none of them, the button turns to All.
- **"Not acquired after all?"** (a mistaken Acquired, a book lost in the post) counts and hides only the books she
  owns; a returned book is never hidden (`markBooksHidden`). Returning is never done from the exhibition card.
- Code: `bookShows`, `SHELF_SHOWS`, `acquiringAfter`, `markBookReturned` (`app/ledger/library.jsx`); `toggleReturned`,
  `nextShow`, `goToBook` (`use_library.jsx`); `ReturnedStamp`, `GridCover` and the tick (`app/screens/library.jsx`);
  the button in `Toolbar`.

## Not yet discussed

- Books with no exhibition in Art Watch (left out for now, above).
