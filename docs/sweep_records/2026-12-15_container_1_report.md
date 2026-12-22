# Container run `run_2026-12-15_015339` — the report

**Done, with faults.** Re-read with her in the session; the overnight report's guesses checked on the live pages. Junk first, at her ask.

## Junk in descriptions

"New" = not in an earlier import. Everything else was already in one.

| Kind | Where |
|---|---|
| A. The show's text missing, other text in its place | • National Gallery: Van Eyck; Renoir and Love (audio tour and gift shop only) — new |
| B. Picture captions | • Rijksmuseum: Drawing!; Vincent Mentzel; In the print cabinets — new; REVOLUSI!<br>• Capodimonte: Caravaggio, Carracci, Rubens, Courbet, Gricci, Jodice, Oltre Caravaggio |
| C. Curator and organiser credits | • National Gallery: Siena; Velasco<br>• Louvre: Primeval Waters; The Carracci Drawings<br>• Frick: Siena; Painting with Fire; Ruffles & Ribbons; Gainsborough; Holy Sepulcher<br>• Uffizi: Self-portraits, 18th and early 19th century<br>• Jacquemart-André: Vallotton (a paragraph on the curator) — new |
| D. Sponsors and patronage | • Borghese: Titian<br>• Capodimonte: Napoli tra i Borbone e la Belle Époque<br>• Uffizi: Magnifico 1492 — new |
| E. Events, openings and hours | • Acquavella: Nicole Wittenberg; Joani Tremblay; Soft Reins; Klossowska, Horizon (Thanksgiving closure) — new<br>• Lévy Gorvy Dayan: La mort de l'amour; Enchanted Alchemies; Yves Klein<br>• Capodimonte: Nafrica-Maschere; Metamorfosi; Mimmo Jodice |
| F. "See our guide, film or website" lines | • Wallace: Caravaggio's Cupid; Flora Yukhnovich<br>• Tate Modern: Light and Magic<br>• Acquavella: Nicole Wittenberg; Rosenquist (its whole text) |
| G. Repeated or run-together text | • Wallace: Rachel Kneebone (title and dates run onto the end) — new<br>• Uffizi: Magnifico 1492 (a paragraph twice) — new<br>• Louvre: Sculpting Colour; Michel Lacoste (subtitle twice)<br>• KHM: Prime Time (a stray icon name, "arrow_outward") |

- **Cause:** A is proven from the live Van Eyck page: the museum now keeps the show's text in a new block, which the sweep does not read. The rest is proven from the rows: the lines sit inside the show's own text and no rule matches them.
- **Fix:** A, a National Gallery recipe change. B to G, a rule per museum, each tested on that museum's page.

## Changes

| Group | What |
|---|---|
| 1. New shows | • Rijksmuseum 38 → 40: Forever for everyone; Operation Night Watch (Fault 6)<br>• Capodimonte 19 → 21: Bramantino; Ducrot – Giordano<br>• Jacquemart-André 5 → 6: Vallotton<br>• KHM 8 → 9: Shoe-Be-Doo!<br>• Budapest: Ex Novo; Haarlem, Florence of the North<br>• Wallace 8 → 11: Rachel Kneebone; Cosimo I; Winston Churchill<br>• Louvre 7 → 12: six older shows, back because last month's past pages failed |
| 2. Your fixes / decisions now reflected | • Wallace: current shows read from the new grid<br>• Louvre: current shows read at the new address<br>• Gone from the text: KHM's address box, Uffizi ticket prices, Lévy Gorvy Dayan's weekly hours, Tate's funders, the Rijksmuseum's "made possible by" (Slavery) |
| 3. Missing shows | • Tate Modern 28 → 4, Tate Britain 20 → 3 (Fault 1)<br>• MAM 16 → 0 (Fault 3)<br>• Louvre: Affinities (Fault 4)<br>• Accademia 1 → 0 (Fault 4); its one show closed on 22 Nov |
| 4. Changed titles | • Louvre: ten shows lost their subtitle (Fault 2)<br>• Uffizi: Magnifico 1492, now the short title<br>• KHM: Bernini; A Different Beauty (punctuation); Head and Shoulders gains "Coins in Fashion" |
| 5. Changed links | • Louvre: all twelve shows, New cards for ten of them (Fault 2)<br>• National Gallery: Waldmüller — Change card<br>• Wallace: The Wallace Collection at War — Change card<br>• Rijksmuseum: In the print cabinets — New card (Fault 7) |
| 6. New dates | • KHM: Prime Time gains an opening date, wrongly (Fault 5) |
| 7. Changed dates | • Acquavella: The Dark Side of the Moon closes 5 Jan, was 10 Jan<br>• Frick: Siena closes 17 Jan, was 18 Jan |
| 8. Description problems | • Junk, above<br>• Louvre: Hosts at the Louvre, Martin Schongauer and A Passion for China have no text (Fault 4)<br>• Rijksmuseum: four old shows with broken pages, as always<br>• National Gallery: German Expressionism is shorter because the museum rewrote it; not a fault |
| 9. Others | • Budapest 68 → 21: normal, last time was the one-off sweep back to 2010<br>• Nothing upcoming listed at Borghese, Brera and the Uffizi<br>• Frick: page 2 of its past shows refused; no show lost<br>• Kept under the lookback rule: Rosenquist; Tosatti; Oltre Caravaggio |

## Faults

1. **Tate: most shows missing.**
   - **What:** Tate Modern's upcoming shows (Monet, Ink, Baya, Munch and others) and Tate Britain's past and upcoming ones (Gainsborough, Hockney, The Tudors).
   - **Cause, proven from the live page:** Tate rebuilt its list. It now shows 6 of 26 results with a new "Show 6 more" button, which the sweep does not recognise.
   - **Fix:** a Tate recipe change to follow the new button, then a Tate re-sweep (your call).
   - **Done 22 Dec:** both Tates re-swept into this run, Tate Modern 13 and Tate Britain 21; no show from last run missing. The 15 rows gone from Tate Modern are its members' and relaxed hours and private views, left out by your rule. New: Art Now: Clara Hastrup. Changed name: Ink → Ink: Life upon Life. The sweep now checks Tate's own total and reports a list read short.
2. **Louvre: shows already in your app would come back as New cards.**
   - **What:** Zurbarán, Sculpting Colour, Primeval Waters, Michel Lacoste's donation, Hosts at the Louvre, Martin Schongauer, Michelangelo Rodin, The Carracci Drawings, The Met at the Louvre, A Passion for China. The overnight report missed this.
   - **Cause, proven by comparing with your last Louvre import and from the app's matching rule:** the Louvre moved every show to a new address, and the sweep now reads the name without its subtitle ("Primeval Waters", not "Primeval Waters: Lessons from Mesopotamia"). The app matches a show by address or by name, and both changed.
   - **Fix:** a Louvre recipe change to read the subtitle back into the name, then this run's names corrected. The names then match and you get Change cards for the link instead. It also ends the doubled subtitles in junk group G.
3. **MAM: nothing read.**
   - **What:** all 16 shows.
   - **Cause, proven from its home page:** the site is being replaced. A temporary page says "Our new website is coming soon!" and lists only what is on now.
   - **Fix:** none yet. Put aside until the new site is up, then new addresses in the recipe.
4. **Louvre and Accademia: refused or no answer.**
   - **What:** Louvre: Affinities missing, three shows with no text. Accademia: its one page.
   - **Cause, proven from the log:** the Louvre answered "too many requests"; its past page gave a server error again today. The Accademia's connection dropped, as last month.
   - **Fix:** none in code. Wait for next month, or re-sweep the Louvre (your call).
5. **KHM: a wrong opening date.**
   - **What:** Prime Time opens 20 Oct 2027, after it closes (14 Mar 2027).
   - **Cause, proven from the live page:** "From 20 October" is a sentence about another show, Cleopatra and Rome. The page gives no opening date for Prime Time. The overnight report had this cause wrong.
   - **Fix:** code. An opening date that falls after the closing is never taken; the row's date goes back to blank.
6. **Rows that may not be exhibitions, under your new decision on galleries.**
   - **What:**
     - Uffizi: the fashion museum's new arrangement; the king's furniture at the Pitti
     - Rijksmuseum: 20th-century galleries; In the print cabinets (both changed every six months); Operation Night Watch (the restoration)
     - Capodimonte: Mimmo Jodice (a new memorial room); Tosatti, Damasa (a permanent installation)
   - **Cause:** none of these museums labels them as anything but an exhibition.
   - **Fix:** your decision, which of these to discard; then a rule for each museum.
7. **Rijksmuseum: a Dutch page.**
   - **What:** In the print cabinets has a Dutch link and Dutch text.
   - **Cause, proven from the live page:** the museum's English list itself links to the Dutch page.
   - **Fix:** none needed if you discard it under Fault 6. Otherwise a recipe change to look for the English page.

## Carried from last run

- MAM: still out, now being rebuilt (Fault 3).
- Accademia: still out (Fault 4).
- Louvre past pages: still failing (Fault 4).
- Louvre new address, Wallace grid, KHM season heading, Brera's info block: held.
- Tate sessions (Relaxed Hours and the like): none in the rows, but too few shows were read to call it tested.
- V&A Punk to Pop: still the one-week placeholder; no new card.
- Junk fixes: held, except the National Gallery's organiser line, which still gets through on Siena.

Say which faults to fix.

Next: stitch and compress both runs, once the faults are fixed.
