# Rijksmuseum — saved pages

Her saves of 5 Oct 2026, for the five descriptions that shrank since 13 Sep and
three odd rows. Finding: **the venue rewrote its pages, not a scraper fault.**

- `draw`, `in_the_rijksmuseum_print_cabinets`, `document_netherlands_new_energy`,
  `document_nederland_tina_farifteh` — each page now carries only the short text
  the sweep read; the longer 13 Sep text is gone from the page.
- `carel_visser` — the page's text is now short lines around a video; the sweep
  read 136 characters, the same reader on this save reads 435. Why the live read
  got less is unproven.
- `women_on_paper`, `clara_and_crawly_creatures` — ~20 KB shells with no text:
  the page fails to draw (she sees a grey screen). Empty description is right.
- `stop_motion` — the listing links the Dutch page; Dutch text. Compression
  writes the summary in English.
- `drawing.html` — read live 19 Nov 2026. The funders are in a "Thanks to" block
  (`logo-block`) naming the show ("The exhibition Drawing! is made possible …"), which
  the sentence rule missed. Test: `sweep_nov_pages.js`.
- `vincent_mentzel`, `revolusi`, `draw_dec`, `in_the_print_cabinets_dec` — read live 22 Dec 2026. The picture
  carousel's captions (`slide-info`) were read as text; without them the page's own later paragraphs are read.
- `now_on_view_dec` — the current listing, read live 22 Dec 2026: the six-monthly displays, the print cabinets at
  their Dutch address and Operation Night Watch among the exhibitions. Test: `sweep_nov27_pages.js`, N27-11 to 16.
