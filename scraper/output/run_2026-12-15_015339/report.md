# Container sweep — run_2026-12-15_015339

**Done, with faults.** All 19 container venues answered or left a marker row. Nothing was swept twice.

## Changes

| Group | What |
|---|---|
| 1. New shows | • Rijksmuseum: *Forever for everyone*; *Operation Night Watch* (no dates — the restoration, not in last run)<br>• Capodimonte 19 → 21: *Bramantino*, *Ducrot – Giordano*<br>• Jacquemart-André: *Vallotton*<br>• KHM: *Shoe-Be-Doo!*<br>• Budapest: *Ex Novo*, *Haarlem, Florence of the North*<br>• Louvre 7 → 12: six older shows, found because last month's past pages failed (Fault 4)<br>• Wallace 8 → 11: three current shows, read from the new grid |
| 2. Your fixes now reflected | • Wallace: the new grid of current shows is read<br>• Louvre: current shows read at the new address<br>• Rijksmuseum: the "made possible by" funder list is gone (*Slavery*)<br>• KHM: no address box or "Further exhibitions" blurb<br>• No Uffizi ticket prices, no Lévy Gorvy Dayan hours, no Tate funders |
| 3. Missing shows | • Tate Modern 28 → 4, Tate Britain 20 → 3 (Fault 1)<br>• MAM 16 → 0 (Fault 2)<br>• Accademia 1 → 0: *TransLucent* closed 22 Nov anyway (Fault 3)<br>• Louvre: *Affinities* (Fault 4) |
| 4. Changed titles | • Uffizi: *Magnifico 1492* (the long title is now short)<br>• KHM: *Bernini*, *A Different Beauty*, *Head and Shoulders. Coins in Fashion* — punctuation or a subtitle |
| 5. Changed links | • National Gallery: *Waldmüller* → its past address — a Change card<br>• Wallace: *The Wallace Collection at War* → its past address — a Change card<br>• Rijksmuseum: *In the print cabinets* → a Dutch address — a New card (Fault 7) |
| 6. New dates | • KHM: *Prime Time* — an opening date filled, but wrong (Fault 9) |
| 7. Changed dates | • Acquavella: *The Dark Side of the Moon* closes 5 Jan, not 10 Jan<br>• Frick: *Siena* closes 17 Jan, not 18 Jan |
| 8. Description problems | • National Gallery: *Van Eyck*, *Renoir and Love* — audio tour and shop text (Fault 5)<br>• National Gallery: *German Expressionism* shorter — the museum rewrote its page; the new text is clean<br>• Rijksmuseum: picture credits in four shows (Fault 6)<br>• Wallace: *Metamorphoses* ends in run-together card text (Fault 8)<br>• National Gallery: *Siena* organiser line (Fault 10)<br>• Louvre: curator credits on two shows (Fault 11); three shows with no text (Fault 4)<br>• Older junk missed last month (Fault 12) |
| 9. Others | • Budapest 68 → 21: last month was the one-time sweep back to 2010; this is the normal lookback (49 older shows left out as they should be)<br>• Uffizi upcoming is empty: *Magnifico* has opened and is now on the current page<br>• Refused: Frick's past page 1 (403), the Louvre's past pages (429)<br>• Nothing on the upcoming pages at Borghese and Brera<br>• Kept by rule (no closing date): Acquavella *Rosenquist*, Capodimonte *Damasa* and *Oltre Caravaggio* |

## Faults

1. **Tate — most shows missing**
   - **What:** Tate Modern's upcoming shows (*Monet*, *Ink*, *Baya*, *Munch* and others) and all of Tate Britain's past shows.
   - **Cause:** proven from the log: each listing page now holds only about six links and has no "more" button; last month it held twenty, across more than one page. Why it changed is a **guess**: Tate has changed how its What's On list loads. The page that would settle it: Tate Modern's What's On list, filtered to exhibitions.
   - **Fix:** a recipe change once the page has been seen. Then a Tate re-sweep, if you want one.
2. **MAM — nothing read**
   - **What:** all 16 shows.
   - **Cause:** proven from the log: its three listing pages now answer "not found" (last month: "come back in an hour"). That the pages have moved is a **guess**. The page that would settle it: MAM's English home page.
   - **Fix:** new addresses in the recipe. Then a MAM re-sweep, if you want one.
3. **Accademia — no answer**
   - **What:** its current page.
   - **Cause:** proven from the log: the connection dropped twice (the same as last month). Its one show had closed anyway.
   - **Fix:** none. Wait for next month.
4. **Louvre — refusals**
   - **What:** *Affinities* is missing. *Hosts at the Louvre*, *Martin Schongauer* and *A Passion for China* have no text. Six older shows are listed as coming from the 2024 archive.
   - **Cause:** proven from the log: the Louvre answered "too many requests" for its past pages and three show pages. *Affinities* closed on 6 Dec, so it is only on the past page, which was refused. Why the six later shows show up under the 2024 page is a **guess**: the slow, refused archive gave back a different page. The page that would settle it: the Louvre's past exhibitions for 2024.
   - **Fix:** the six shows themselves are real and correct; only their "found on" note is wrong. For the rest, wait for next month or re-sweep the Louvre (your call).
5. **National Gallery — tour and shop text in place of the show**
   - **What:** *Van Eyck: The Portraits*, *Renoir and Love*.
   - **Cause:** proven from the rows: the text is the audio-tour and gift-shop blurbs. That these panels appear once a show opens is a **guess**. The page that would settle it: the *Van Eyck* page.
   - **Fix:** a recipe change to skip the tour and shop panels. The rows are kept as swept.
6. **Rijksmuseum — picture credits**
   - **What:** *Drawing!*, *REVOLUSI!*, *Vincent Mentzel*, *In the print cabinets* (lines like "…gift Dr…", "Purchased with the su…").
   - **Cause:** proven from the rows: the image captions are read as text.
   - **Fix:** a Rijksmuseum recipe change to drop the captions.
7. **Rijksmuseum — Dutch page**
   - **What:** *In the Rijksmuseum print cabinets*.
   - **Cause:** proven from the row: it now links to the Dutch page and carries Dutch text. That the English listing now points to the Dutch page is a **guess**. The page that would settle it: the English current-exhibitions page.
   - **Fix:** a recipe change, after a look.
8. **Wallace — card text run into the description**
   - **What:** *Metamorphoses: Porcelain Sculpture by Rachel Kneebone* ends in "…masterpieces.Metamorphoses… Free display23 September 2026 - 25 April 2027".
   - **Cause:** proven from the row: the new grid's card header is read as text.
   - **Fix:** a Wallace recipe change.
9. **KHM — impossible dates**
   - **What:** *Prime Time* opens 20 Oct 2027 and closes 14 Mar 2027.
   - **Cause:** proven from the note: the opening day was read from a sentence ("From 20 October"), and the year came from the listing page's closing year.
   - **Fix:** code: when only a closing year is known and the opening would fall after the closing, use the year before.
10. **National Gallery — organiser line**
    - **What:** *Siena* ends "The exhibition was organised by the National Gallery and The Metropolitan Museum of Art".
    - **Cause:** proven: last month's fix catches only the form used on the *Zurbarán* page.
    - **Fix:** widen the National Gallery's organiser rule.
11. **Louvre — curator credits**
    - **What:** *Primeval Waters* and *The Carracci Drawings* end with the curators' names and departments.
    - **Fix:** a Louvre recipe change.
12. **Older junk, in last month's rows too and missed then**
    - **What:**
      - Wallace *Caravaggio's Cupid*: the audio guide line
      - Acquavella *Nicole Wittenberg* and *Joani Tremblay*: reception times
      - Lévy Gorvy Dayan *Enchanted Alchemies* and *Yves Klein*: event times
      - Borghese *Titian*: the sponsor
      - Tate *Light and Magic*: an "exhibition guide" line
    - **Fix:** one rule per venue.

## Carried from last run

- **MAM:** still out. Now "not found", not "come back in an hour" (Fault 2).
- **Accademia:** still out. The connection drops (Fault 3).
- **Louvre past pages:** still refused, now "too many requests" (Fault 4).
- **Menil, Cincinnati:** moved to your laptop since then. Not in this run.
- **V&A *Punk to Pop*:** the one-week placeholder is unchanged, so no new card.
- **Louvre new address:** held for current shows.
- **Tate Modern sessions:** none in the rows, but the list shrank (Fault 1), so the fix wasn't put to the test.
- **Wallace new grid:** held. One description problem (Fault 8).
- **KHM season heading:** held. Shows read, new ones found.
- **Brera info block:** held. No hours or tickets in the text.
- **Junk fixes:** held for KHM, the Uffizi, Lévy Gorvy Dayan, Tate funders, the Rijksmuseum's "made possible by" and the National Gallery's ticket line. Not held for the National Gallery's organiser line (Fault 10) or the Rijksmuseum's picture credits (Fault 6).

Say which faults to fix.

Next: your home sweep, then stitch and compress.
