# Container run `run_2026-12-15_015339` — the plan

Faults 1 to 7 are numbered as in the report. Settled so far; a later session adds what is agreed on the rest.

## Put aside until next run

- **MAM (Fault 3):** nothing to do. Its site is being replaced; try again next month and see if the new site is live.

## Tentative conclusions

- **Louvre past pages (Fault 4):** server errors or "too many requests", two months running.

## Fixes to make

1. **Tate (Fault 1):** the whole list read past the new "Show 6 more" button; both Tates re-swept into this run
   (Tate Modern 13, Tate Britain 21). Done.
2. **Louvre names (Fault 2):** the subtitle read back into the name; this run's names corrected. Done.
3. **Junk:** National Gallery's text from its new "About" section; the Rijksmuseum's captions dropped; rows corrected.
   Done. Everything else in the report's junk table is left alone, under the new junk check.
4. **Rijksmuseum rows dropped (Fault 6, her decision):** displays changed every six months (20th-century galleries,
   In the print cabinets) and the restoration project (Operation Night Watch). Fault 7 goes with the print cabinets.

**Not yet decided:** Fault 4 (re-sweep the Louvre or wait), Fault 5 (KHM, Prime Time's date), Fault 6 at the Uffizi
and Capodimonte.

## Process changes

- **The junk check** reads only the texts a model will read, before any model runs, and reports only what could
  mislead a description (`docs/compression.md`).
- **The container saves its pages**, only those of shows needing a description (`docs/sweep_operation.md`).
