# Home sweep, `run_2026-12-22_112332` (eight venues) and `run_2026-12-17_160125` (the Morgan) — the report

**Done, with six faults.** All nine venues are complete.

## Changes

| Group | What |
|---|---|
| 1. New shows | • Met 111 → 115: Architectures of Chinese Painting; Celebrating the Year of the Ram (Fault 2); Alexandria; Small Trades<br>• Menil 25 → 27: Joseph Beuys drawings; Glass<br>• d'Orsay 58 → 59: The Decorative Arts (1850–1890), Nicole Dassault Gallery (Fault 3)<br>• Art Institute 63 → 66: Felix Gonzalez-Torres; Rene Matić; Orlando Cabanban's Chicago<br>• MoMA 14 → 18: Philip Guston; Bold Is Better; Freedom and Futures; Eva Hesse; William H. Johnson; Ana Mendieta<br>• Also new to your app, because late November's home runs were never imported: more shows at the Met, the Morgan and Cincinnati, and Yohan Serfaty at Arts Décoratifs (Fault 5) |
| 2. Your decisions now reflected | • Met: P.S. Art, the commissions, the Burdick baseball cards and the Christmas crèche left out<br>• Menil: Foyer Installations, "… from the Collection", Recent Acquisitions and the undated galleries left out; no funders, news teasers or curator credits<br>• Cincinnati: Special Features page read, none in the rows; no "Curated by" or sponsor lines<br>• MoMA: Installations and projects left out<br>• Art Institute: collection rotations and installations left out |
| 3. Missing shows | • MoMA: Peggy Weil and Sarah Michelson, both closed; MoMA's past is not read |
| 4. Changed titles | • d'Orsay: Jenny Holzer: J'AI VU (capitals only) |
| 5. Changed links | • d'Orsay: Echoes of the Invisible has a new address and an English-only title; QC expects a New card |
| 7. Changed dates | • d'Orsay, real: Bracquemond closes 3 Jan 2027, was 6 Dec; Maurice Denis now 8 Oct – 14 Mar 2027; Édouard Vuillard now 12 Jan – 4 Apr 2027<br>• d'Orsay, wrong opening days (Fault 1)<br>• MoMA, real: Pierre Huyghe closes 24 Jan 2027, was 29 Nov; Taking Back Our Space closes 1 May 2027, was 2 May<br>• MoMA, wrong: Architects of Liberation (Fault 2)<br>• Met, real: Ecologies of Painting closes 18 Jan 2027, was 17 Jan<br>• Met, wrong: Across Wine-Dark Seas lost its opening date (Fault 4) |
| 8. Description problems | • Arts Décoratifs: Yohan Serfaty has no description (Fault 5)<br>• Junk lines at the Met, Art Institute, Morgan and MoMA (Fault 6)<br>• QC queried David Hartt (Met): cleared, it is a real description |
| 9. Others | • The Morgan was refused part-way on 22 Dec, so its rows are from 17 Dec. Its current and upcoming lists were read again on 22 Dec and held the same number of shows<br>• d'Orsay was refused once on 22 Dec, then read in full later that day<br>• Shows closed before 22 June (Morgan: 17 June) not read, as a routine sweep; still counted |

## Faults

1. **Five d'Orsay opening dates are wrong.**
   - **What:** Le Gray, Echoes of the Invisible, Bracquemond and Maurice Denis are one day early; What a Wonderful World is three days late.
   - **Cause, proven from the kept pages:** once a show is open, the listing says only "Until …". The sweep then takes the opening from the page's hidden data, which disagrees with the date printed on the page.
   - **Fix:** code. Read d'Orsay's printed date before the hidden one, and correct the five rows.
2. **Two dates misread.**
   - **What:** Architects of Liberation (MoMA) opens 3 Jan 2026; it should be 5 July 2026. Year of the Ram (Met) closes the day it opens; it should be January 2028.
   - **Cause, proven by running the date reader on the pages' own words:** MoMA's "Member Last Look, Jan 3" was read as the opening. The Met's "January 30, 2027–January 2028" has no closing day, so the reader kept only the first date and called it the closing.
   - **Fix:** code, in the date reader the app shares. Ignore "Member Last Look"; read a closing month with no day, and give it an assumed day as you decided for months.
3. **A d'Orsay closing date was invented, on what is really a permanent gallery.**
   - **What:** The Decorative Arts (1850–1890) says it closes 3 Dec 2027. The museum says 30 Dec 2040.
   - **Cause, proven from the kept page and the row's note:** the reader does not accept 2040 as a year, so it cut "December 30th, 2040" down to "December 3" and borrowed a year.
   - **Fix:** code, so a date is never cut short. **Your decision:** you keep all d'Orsay displays, but this is the museum's reopened permanent gallery, tagged "New galleries". Keep it or leave it out? I suggest leaving it out.
4. **Across Wine-Dark Seas (Met) lost its opening date.**
   - **What:** it should open 20 Dec 2026.
   - **Cause, proven from the kept page:** the show opened between the two sweep days. The listing stopped printing the opening, and the sweep reused the page it kept on 17 Dec without taking the date from it.
   - **Fix:** code. A reused page also fills a missing date; the row corrected from the page.
5. **Yohan Serfaty (Arts Décoratifs) has no description, and "[FEATURED EXHIBITION]" in its title.**
   - **Cause, proven from the code:** a title opening with a bracket is taken for one of the sweep's own marker rows, so its page is never opened. It would get no teaser either.
   - **Fix:** a recipe rule dropping that label from the title. The description needs that one page read from your laptop, or it fills at January's sweep.
6. **Junk lines in descriptions.**
   - **What:**
     - Met, funders: Afterlives, A Passion for Jade, Embracing Color
     - Met, library hours: Marketing the Gilded Age, Futurism, Constructivism, and Dada in Georgia
     - Met, a hashtag: Architectures of Chinese Painting
     - Art Institute, a funder: Zurbarán
     - Art Institute, visitor tips or a video plug: Mary Cassatt, Willem de Kooning, Jitish Kallat
     - Morgan, "Exhibition Location: … See map": eight current and upcoming shows
     - MoMA, a content warning: Philip Guston
   - **Cause, proven from the rows and the recipes:** the lines sit inside the show's own text and no rule matches their wording. The Met funder lines were already there in October.
   - **Fix:** a recipe rule for each of the four venues, tested on the kept pages; the rows corrected from them, no re-sweep.

## Carried from last run

- Menil's fixes (funders, teasers, curator credits): held.
- Cincinnati's fixes (credits, sponsors, special features): held.
- Met's excluded series: held. Scholastic did not come up, so that one is untested.
- No credit lines at the Met and Art Institute: failed (Fault 6). At Arts Décoratifs: held.
- No "page couldn't be read" card for an empty Art Institute page 2: held.
- "Cloudflare lets the visible Chrome through": not always. Menil, Cincinnati, the Art Institute, MoMA and the British Museum were clean; the Morgan and d'Orsay were each refused once.

Say which faults to fix.

Next: stitch and compress, once the faults are fixed.
