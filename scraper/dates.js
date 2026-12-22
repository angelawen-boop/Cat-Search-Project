/**
 * dates.js — THE date reader, and the capitals fixer for titles, shared by the scraper
 * and the app (one copy: two parsers drifted apart twice and lost dates).
 * `node build/app_join.js` writes everything above module.exports into
 * Cat_Watch.jsx, and `node build/app_join.js --check` (the tests run it) fails until it
 * has. Edit HERE, then run the join. Pure: nothing above module.exports may use Node but the
 * register line (`//@register`) and the keys line (`require('./keys.js')`), which the join replaces
 * with the page's own register and KEYS.
 * Formats and their reasons: docs/scraper.md §3.
 */
'use strict';
const { foldLetters } = require('./keys.js');

// ── Date helpers ──────────────────────────────────────────────────────────────
// Every month spelling a venue has used, one list (docs/scraper.md §3): per language, its full names
// then its short forms, each with its month number. MONTHS, MONTH_PATTERN and GERMAN_DAY_DOT are all
// built from it. A spelling an earlier language already has is listed again only where the German
// day needs it ("30. April"). English is written capitalised, as the pattern carries it.
const MONTH_SPELLINGS = [
  { lang: 'en',
    long: { January:1, February:2, Feburary:2 /* a venue's own misspelling (Jacquemart-André) */, March:3, April:4, May:5,
      June:6, July:7, August:8, September:9, October:10, November:11, December:12 },
    short: { Sept:9, Jan:1, Feb:2, Mar:3, Apr:4, Jun:6, Jul:7, Aug:8, Sep:9, Oct:10, Nov:11, Dec:12 } },

  // Italian, for the five Italian venues ("11 maggio-12 giugno 2025"). gennaio/giugno and marzo/maggio
  // differ late, so short forms stay long enough to be unambiguous; the three-letter forms are the
  // Accademia's ("10 set 2026 - 22 nov 2026"). Longest first: sett before set, genn before gen.
  { lang: 'it',
    long: { gennaio:1, febbraio:2, marzo:3, aprile:4, maggio:5, giugno:6,
      luglio:7, agosto:8, settembre:9, ottobre:10, novembre:11, dicembre:12 },
    short: { genn:1, febbr:2, magg:5, giu:6, lug:7, ago:8, sett:9, ott:10, dic:12, set:9, gen:1, mag:5 } },

  // French ("Du 2 mars au 19 mai 2024", Chantilly), with and without accents.
  { lang: 'fr',
    long: { janvier:1, février:2, fevrier:2, mars:3, avril:4, mai:5, juin:6, juillet:7, août:8, aout:8,
      septembre:9, octobre:10, décembre:12, decembre:12 },
    short: { janv:1, févr:2, fevr:2, avr:4, juil:7, déc:12 } },

  // German ("30. Juni 2024 – 5. Januar 2025", Emil Schumacher Museum), Austrian "Jänner" too.
  { lang: 'de',
    long: { januar:1, jänner:1, februar:2, märz:3, maerz:3, april:4, mai:5, juni:6, juli:7, august:8,
      september:9, oktober:10, november:11, dezember:12 },
    short: { okt:10, dez:12 } },
];

// Month name (lower case) to number.
const MONTHS = Object.fromEntries(MONTH_SPELLINGS.flatMap(l => [...Object.entries(l.long), ...Object.entries(l.short)])
  .map(([name, n]) => [name.toLowerCase(), n]));

/**
 * A weekday in front of a date. Longest alternative first ("sat" before "saturday"
 * leaves "urday"), and anchored on a following day or month, so "the Sun King" is safe.
 */
const WEEKDAY_PREFIX_SRC =
  '\\b(?:monday|tuesday|wednesday|thursday|friday|saturday|sunday' +
  '|thurs|thur|tues|weds|mon|tue|wed|thu|fri|sat|sun)\\.?,?\\s+';

// Ordinal days ("May 23rd", Orsay's cards; French "1er"): both parsers drop the suffix first. A suffix
// set apart by a space ("September 29 th 2012", the Correr's archive) only in small letters, so "5 St"
// (a saint, a street) stays.
const ORDINAL_SUFFIX = /\b(\d{1,2})(?:[sS][tT]|[nN][dD]|[rR][dD]|[tT][hH]|[eE][rR]| (?:st|nd|rd|th))\b/g;

// One month pattern for every parser: every language's full names, then every short form, each
// spelling once; a trailing full stop allowed ("Sept."). The (?![A-Za-z]) is load-bearing: without it
// "7 November 2025" can match as "7 Nov" + "ember 2025", silently defeating any lookahead after it.
const MONTH_PATTERN = (() => {
  const seen = new Set(), out = [];
  for (const kind of ['long', 'short']) {
    for (const l of MONTH_SPELLINGS) {
      for (const name of Object.keys(l[kind])) {
        if (seen.has(name.toLowerCase())) continue;
        seen.add(name.toLowerCase());
        out.push(name);
      }
    }
  }
  return '(?:' + out.join('|') + ')\\.?(?![A-Za-z])';
})();

// A German day is written with a full stop ("30. Juni"): the stop leaves before a month name.
const GERMAN_DAY_DOT = (() => {
  const de = MONTH_SPELLINGS.find(l => l.lang === 'de');
  const names = [...Object.keys(de.long), ...Object.keys(de.short)].join('|');
  return new RegExp('(?<![\\d.])(\\d{1,2})\\.\\s*(?=(?:' + names + ')\\.?(?![A-Za-zäöü]))', 'gi');
})();

// Month name to number, tolerating the trailing full stop the pattern allows.
function monthNum(name) {
  return MONTHS[String(name || '').toLowerCase().replace(/\.$/, '')];
}

/**
 * YYYY-MM-DD only when the day exists: JavaScript rolls 2026-02-31 into March, a
 * plausible wrong date. Otherwise '' and the notes say why.
 */
function ymd(y, m, d) {
  const yy = parseInt(y, 10), mm = parseInt(m, 10), dd = parseInt(d, 10);
  if (!plausibleYear(yy)) return '';
  if (!(mm >= 1 && mm <= 12) || !(dd >= 1 && dd <= 31)) return '';
  const dt = new Date(Date.UTC(yy, mm - 1, dd));
  if (dt.getUTCFullYear() !== yy || dt.getUTCMonth() !== mm - 1 || dt.getUTCDate() !== dd) return '';
  return `${yy}-${String(mm).padStart(2, '0')}-${String(dd).padStart(2, '0')}`;
}

/**
 * The opening year when the venue printed the year only on the closing side: a range
 * running backwards within one year crosses new year ("December 5 - January 20, 2026"
 * opened in 2025).
 */
function startYearFor(startMo, startDay, endMo, endDay, endYear) {
  const backwards = startMo > endMo || (startMo === endMo && startDay > endDay);
  return backwards ? endYear - 1 : endYear;
}

function parseMonthDay(str, fallbackYear) {
  // e.g. "March 2", "July 26, 2026", "Sept. 21, 2024" — the full stop allowed, as
  // MONTH_PATTERN allows it.
  const m = str.trim().match(/^([A-Za-z]+\.?)\s+(\d{1,2})(?:,\s*(\d{4}))?$/);
  if (!m) return null;
  const mo = monthNum(m[1]);
  if (!mo) return null;
  const yr = m[3] ? parseInt(m[3], 10) : fallbackYear;
  if (!yr) return null;
  return ymd(yr, mo, m[2]) || null;
}

// Range separators, shared by both parsers (they once drifted): "-", "to", "till",
// "until", "through", Dutch "t/m", Italian "al" and its elisions "all'"/"alle"/"allo", French "au".
// Longest alternative first, or "al" eats "all'8". A comma may sit before the
// separator ("From May 16, 2025, to May 17, 2027" — Brera).
const RANGE_SEP = "\\s*,?\\s*(?:-|t/m|to|till|until|through|all['\u2019]|all[oe]|al|au)\\s*";

// ── Day first or month first ── A date written only in numbers ("4/2/2019") is read in an order the
// numbers settle (a number over 12 cannot be a month) or, when they cannot, in the order recorded here
// for its venue. Each venue's order comes from its own pages; a venue not listed whose numbers cannot
// settle it gets ORDER_UNKNOWN_NOTE, and a session records its order (her design; docs/scraper.md §3).
// Recorded on each venue's register entry (venues/register.js: read.dateOrder, read.spacedYear). In the
// app the join puts the page's own register in place of the line below.
const REGISTER = require('../venues/register.js').VENUES; //@register
const DATE_ORDER = Object.fromEntries(REGISTER.filter(v => v.read.dateOrder).map(v => [v.id, v.read.dateOrder]));
// Venues that write day.month with the year after a space, on the closing side or both
// ("16.2–26.5 2013", "8.10 2011–15.1 2012" — Moderna Museet). A venue rule (her decision: a
// venue's fault gets that venue's rule), so it reads nowhere else. DS-012.
const SPACED_YEAR_VENUES = new Set(REGISTER.filter(v => v.read.spacedYear).map(v => v.id));
const ORDER_UNKNOWN_NOTE = "Dates not yet read \u2014 confirm whether the venue's date format is day first or month first.";

/**
 * 'day' or 'month' for numeric [first, second] pairs: settled by a number over 12, else the venue's
 * recorded order; 'bad' when the numbers contradict each other, '' when nothing settles it.
 */
function numberOrder(pairs, venue) {
  const dayFirst = pairs.some(([a]) => a > 12), monthFirst = pairs.some(([, b]) => b > 12);
  if (dayFirst && monthFirst) return 'bad';
  if (dayFirst) return 'day';
  if (monthFirst) return 'month';
  return DATE_ORDER[venue] || '';
}
const byOrder = (order, a, b) => order === 'day' ? { day: a, mon: b } : { day: b, mon: a };

const WEEKDAY_PREFIX = new RegExp(WEEKDAY_PREFIX_SRC + '(?=\\d|' + MONTH_PATTERN + ')', 'gi');
const stripWeekdays = t => String(t || '').replace(WEEKDAY_PREFIX, '');
// A clock time, with any time zone: "10:00 am ET", "5pm", "10:30–11 a.m." (Yale prints
// one beside each date, which broke the range). am/pm is required, so a year never matches.
const CLOCK_TIME = /,?\s*\b\d{1,2}(?::\d{2})?\s*(?:-\s*\d{1,2}(?::\d{2})?\s*)?[ap]\.?m\b\.?(?:\s+(?:[ECMP][SD]?T|GMT|BST|CES?T)\b)?/gi;
// MoMA's card prints a members' day above the run ("Member Last Look, Jan 3", then "Through Jan 2, 2027"):
// never one of the show's own dates.
const MEMBER_LAST_LOOK = new RegExp(
  `\\bMembers?\\s+Last\\s+Look,?\\s+${MONTH_PATTERN}\\s+\\d{1,2}(?:-\\d{1,2})?(?!\\d)(?!,?\\s*\\d{4})`, 'gi');

/**
 * A run extended after it was announced ("extended to02/11/2025", Uffizi; "prorogata
 * al 9 giugno 2026", Capodimonte) — a general museum fact, so in the shared parser.
 */
const EXTENDED_TO = new RegExp(
  // The trigger is the word, verb or noun; a few words may sit between it and the
  // separator, never a full stop.
  '(?:extend(?:ed|ing)?|extension|prorogat[ao])[^.]{0,30}?' +
  // Longest alternative first, or "al" matches the start of "all'8".
  '(?:through|until|to|all[\'\u2019]|alla|al)\\s*' +
  '(' +
    '\\d{1,2}\\s*[/.]\\s*\\d{1,2}\\s*[/.]\\s*\\d{4}' +      // 02/11/2025
    '|\\d{1,2}\\s+' + MONTH_PATTERN + '(?:\\s+\\d{4})?' +          // 9 giugno 2026
    '|' + MONTH_PATTERN + '\\s+\\d{1,2}(?:,?\\s*\\d{4})?' +        // October 11
  ')', 'i');

/** Apply an extension: it only ever moves the closing date LATER, so a stray match cannot shorten a run. */
function applyExtension(range, text, venue) {
  if (!range || !range.end || !text) return range;
  const t = String(text);
  const m = EXTENDED_TO.exec(t);
  if (!m) return range;

  const dm = readDayMonth(m[1], venue);
  if (!dm) return range;
  let { day, mon, year } = dm;
  const quote = frag(m);

  // No year on the extension: take it from the closing date written just before the
  // trigger, crossing into the next year only if earlier ("until 20 December, extended
  // to 18 January"). Never roll the range's own closing date forward — it may already
  // be the extension (Capodimonte's header put Gricci and Lotto a year late).
  if (!year) {
    const before = precedingDate(t.slice(0, m.index), range.end);
    if (before) {
      year = Number(before.slice(0, 4));
      if (ymd(year, mon, day) <= before) year += 1;
    } else {
      // Nothing to anchor on: the closing date's own year, taken only if that
      // is later. Otherwise the year is unknown and the note says so.
      year = Number(range.end.slice(0, 4));
      const same = ymd(year, mon, day);
      if (same && same < range.end) return { ...range, extensionUnclear: quote };
    }
  }
  const iso = ymd(year, mon, day);
  // Only ever LATER. The same date is the header repeating itself; an earlier
  // one is an older extension the header has overtaken.
  if (!iso || iso <= range.end) return range;
  return { ...range, end: iso, extendedFrom: range.end, extendedRaw: quote };
}

/** "11 novembre", "October 11", "02/11/2025" → { day, mon, year (0 if none) }; numbers in the venue's order. */
function readDayMonth(s, venue) {
  const M = MONTH_PATTERN;
  const numeric = s.match(/^(\d{1,2})\s*[/.]\s*(\d{1,2})\s*[/.]\s*(\d{4})$/);
  if (numeric) {
    const order = numberOrder([[+numeric[1], +numeric[2]]], venue);
    return order === 'day' || order === 'month' ? { ...byOrder(order, +numeric[1], +numeric[2]), year: +numeric[3] } : null;
  }
  const dayFirst = s.match(new RegExp(`^(\\d{1,2})\\s+(${M})(?:\\s+(\\d{4}))?$`, 'i'));
  if (dayFirst) return ok(+dayFirst[1], monthNum(dayFirst[2]), +(dayFirst[3] || 0));
  const monthFirst = s.match(new RegExp(`^(${M})\\s+(\\d{1,2})(?:,?\\s*(\\d{4}))?$`, 'i'));
  if (monthFirst) return ok(+monthFirst[2], monthNum(monthFirst[1]), +(monthFirst[3] || 0));
  return null;
  function ok(day, mon, year) { return day && mon ? { day, mon, year } : null; }
}

/**
 * The date an extension replaces: the LAST day-and-month in the same passage
 * before the trigger — back to the previous full stop, at most 80 characters.
 * Its own year if printed; otherwise the closing date's year, or the year
 * before when that would put it after the closing date. '' if there is none.
 */
function precedingDate(before, closing) {
  const M = MONTH_PATTERN;
  const tail = before.slice(-80).split(/\.\s/).pop();
  const re = new RegExp(`(\\d{1,2})\\s+(${M})(?:\\s+(\\d{4}))?|(${M})\\s+(\\d{1,2})(?:,?\\s*(\\d{4}))?`, 'gi');
  let last = null, x;
  while ((x = re.exec(tail))) last = x;
  if (!last) return '';
  const day = +(last[1] || last[5]), mon = monthNum(last[2] || last[4]);
  let year = +(last[3] || last[6] || 0);
  if (!day || !mon) return '';
  if (!year) {
    year = Number(closing.slice(0, 4));
    if (ymd(year, mon, day) > closing) year -= 1;
  }
  return ymd(year, mon, day) || '';
}

/** The one note for an extension, on every path: where the new date came from. */
function extensionNote(range) {
  if (range.extendedFrom) {
    return `Closing date extended from ${dayText(range.extendedFrom)} to ${dayText(range.end)}: "${range.extendedRaw}".`;
  }
  if (range.extensionUnclear) {
    return `An extension is mentioned but its year is not stated, so the closing date was left as published: "${range.extensionUnclear}".`;
  }
  return '';
}

/**
 * A run cut short ("the COVID-19 crisis forced us to close the exhibition earlier", MSK Ghent): a
 * paragraph that says the show closed early AND gives the run again with the same opening day moves
 * the closing date to that paragraph's. Only ever EARLIER and after the opening, so a museum's
 * early-closing hours, which never restate the run, cannot match.
 */
const CLOSED_EARLY = /\b(?:clos(?:e|ed|ing)|end(?:ed)?|shut)\b[^.]{0,25}\b(?:exhibition|show)\b[^.]{0,25}\b(?:early|earlier|prematurely|ahead of schedule)\b|\b(?:exhibition|show)\b[^.]{0,40}\b(?:closed|ended|shut)\b[^.]{0,25}\b(?:early|earlier|prematurely|ahead of schedule)\b/i;

function closedEarly(range, text, venue) {
  if (!range || !range.start || !range.end || !text) return range;
  for (const para of String(text).split(/\n+/)) {
    const m = CLOSED_EARLY.exec(para);
    if (!m) continue;
    const p = findDateRangeInProseCore(para, range.end.slice(0, 4), venue);
    if (p.start === range.start && p.end && p.end > range.start && p.end < range.end) {
      return { ...range, end: p.end, closedEarlyFrom: range.end, closedEarlyRaw: frag(m) };
    }
  }
  return range;
}

/** The one note for a run cut short, on every path. */
function closedEarlyNote(range) {
  return range && range.closedEarlyFrom
    ? `Closed early on ${dayText(range.end)}, not ${dayText(range.closedEarlyFrom)} as published: "${range.closedEarlyRaw}".`
    : '';
}

function dayText(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  return `${d} ${['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][m - 1]} ${y}`;
}

// The seasons, and the words before a month or season that say which side of the run it is.
const SEASON = 'spring|summer|autumn|fall|winter';
const END_WORD = 'through|thru|until|till|closes|closing|close|ends|ending|end|bis';
const START_WORD = 'opens|opening|open|from|since|starts|starting|start|begins|beginning|begin';
const SIDE_WORD = `(?:${END_WORD}|${START_WORD})`;

// Read docs/scraper.md §3 before changing this parser: every format found in the wild,
// the guards against art-history dates, and why `looseSingles` exists.
// opts.looseSingles: true for a listing card (a short string about one show); false for
// page text, where loose patterns are a lottery (a 1994 photo caption once became a 2024
// show's opening date).
// opts.venue: the venue's code, for the order of an all-number date (DATE_ORDER).
// opts.anyYear: no year floor, for date words already cut out of the text (Paste: Claude
// copies them, so a lifespan or a caption cannot be among them).
function findDateRange(raw, opts = {}) {
  if (!opts.anyYear) return applyExtension(findDateRangeCore(raw, opts), raw, opts.venue);
  yearFloor = 1;
  try { return applyExtension(findDateRangeCore(raw, opts), raw, opts.venue); }
  finally { yearFloor = PLAUSIBLE_YEAR_MIN; }
}

function findDateRangeCore(raw, opts = {}) {
  const looseSingles = opts.looseSingles !== false;
  if (!raw) return { start: '', end: '', raw: '' };
  // Normalise every dash (the National Gallery mixes U+2012 and U+2013).
  const s = String(raw).replace(/[\u2010-\u2015\u2212\u2043]/g, '-')
    .replace(CLOCK_TIME, '')
    .replace(MEMBER_LAST_LOOK, '')
    // Weekdays carry no date and break every range pattern (Wallace), so they go first.
    .replace(WEEKDAY_PREFIX, '')
    .replace(ORDINAL_SUFFIX, '$1')
    .replace(GERMAN_DAY_DOT, '$1 ')
    .replace(/\s+/g, ' ').trim();
  const M = MONTH_PATTERN;

  // All-numeric ranges, in the order the numbers settle or the venue's recorded order (numberOrder).
  // Unsettled, the result says so (orderUnknown) unless a later pattern reads the text. Slashes on a
  // listing card or a show page's date line only (opts.slashes): on a sweep's page they read a sidebar.
  let unknown = null;
  const numRange = (m, sDay, sMo, eDay, eMo, sYr, eYr) => {
    const order = numberOrder([[sDay, sMo], [eDay, eMo]], opts.venue);
    if (order === 'bad') return null;
    if (!order) { if (!unknown) unknown = { start: '', end: '', orderUnknown: true, shownText: frag(m), raw: frag(m) }; return null; }
    const a = byOrder(order, sDay, sMo), b = byOrder(order, eDay, eMo);
    const startYr = sYr || startYearFor(a.mon, a.day, b.mon, b.day, eYr);
    const r = sane(ymd(startYr, a.mon, a.day), ymd(eYr, b.mon, b.day), frag(m));
    return r.start || r.end ? r : null;
  };
  // Day.month, the year after a space (SPACED_YEAR_VENUES).
  const spaced = SPACED_YEAR_VENUES.has(opts.venue) && s.match(new RegExp(
    `\\b(\\d{1,2})\\.(\\d{1,2})(?:\\s+(\\d{4}))?${RANGE_SEP}(\\d{1,2})\\.(\\d{1,2})\\s+(\\d{4})\\b`));
  if (spaced && plausibleYear(+spaced[6]) && (!spaced[3] || plausibleYear(+spaced[3]))) {
    const [a1, b1, a2, b2] = [1,2,4,5].map(i => Number(spaced[i]));
    const r = numRange(spaced, a1, b1, a2, b2, spaced[3] ? +spaced[3] : 0, +spaced[6]);
    if (r) return r;
  }
  // Two-digit years on both sides ("11.10.24 - 27.4.25", Louisiana).
  const dotted2 = s.match(new RegExp(
    `\\b(\\d{1,2})\\.(\\d{1,2})\\.(\\d{2})${RANGE_SEP}(\\d{1,2})\\.(\\d{1,2})\\.(\\d{2})(?![\\d.:])`));
  if (dotted2) {
    const [a1, b1, y1, a2, b2, y2] = [1,2,3,4,5,6].map(i => Number(dotted2[i]));
    const r = numRange(dotted2, a1, b1, a2, b2, 2000 + y1, 2000 + y2);
    if (r) return r;
  }
  // The year on the closing side only ("25.05.–24.11.2024", Kunstmuseum Basel; "01.02 – 30.04.20", MSK Ghent).
  const dottedOpen = s.match(new RegExp(
    `\\b(\\d{1,2})\\.(\\d{1,2})\\.?${RANGE_SEP}(\\d{1,2})\\.(\\d{1,2})\\.(\\d{4}\\b|\\d{2}(?![\\d:]|\\.\\d))`));
  const openYr = dottedOpen && (dottedOpen[5].length === 2 ? 2000 + +dottedOpen[5] : +dottedOpen[5]);
  if (dottedOpen && plausibleYear(openYr)) {
    const [a1, b1, a2, b2] = [1,2,3,4].map(i => Number(dottedOpen[i]));
    const r = numRange(dottedOpen, a1, b1, a2, b2, 0, openYr);
    if (r) return r;
  }
  // Full years on both sides, a dash or a bar between ("22.05.2008 | 14.08.2008", the Borghese's archive site).
  const num = s.match(new RegExp(
    `\\b(\\d{1,2})\\.(\\d{1,2})\\.(\\d{4})(?:${RANGE_SEP}|\\s*\\|\\s*)(\\d{1,2})\\.(\\d{1,2})\\.(\\d{4})\\b`))
    || ((looseSingles || opts.slashes) && s.match(new RegExp(
    `\\b(\\d{1,2})[\\/.](\\d{1,2})[\\/.](\\d{4})${RANGE_SEP}(\\d{1,2})[\\/.](\\d{1,2})[\\/.](\\d{4})\\b`)));
  if (num) {
    const [a1, b1, y1, a2, b2, y2] = [1,2,3,4,5,6].map(i => Number(num[i]));
    if (plausibleYear(y1) && plausibleYear(y2)) {
      const r = numRange(num, a1, b1, a2, b2, y1, y2);
      if (r) return r;
    }
  }

  // Day-first European form, as used by Borghese and the National Gallery:
  // "1 November 2025 to 11 January 2026", "19 June till 13 September 2026".
  let dm = s.match(new RegExp(`(\\d{1,2})\\s+(${M})\\s*(\\d{4})?${RANGE_SEP}(\\d{1,2})\\s+(${M})\\s+(\\d{4})`, 'i'));
  if (dm && plausibleYear(dm[6])) {
    const endYr = parseInt(dm[6], 10);
    const sMo = monthNum(dm[2]), eMo = monthNum(dm[5]);
    if (sMo && eMo) {
      const sDay = parseInt(dm[1], 10), eDay = parseInt(dm[4], 10);
      // A published opening year that fails the plausibility check refuses the WHOLE
      // range, never swapped for the closing year (an artist's lifespan, Mimmo Jodice).
      if (dm[3] && !plausibleYear(dm[3])) return { start: '', end: '', raw: '' };
      const startYr = dm[3] ? parseInt(dm[3], 10)
                            : startYearFor(sMo, sDay, eMo, eDay, endYr);
      return sane(ymd(startYr, sMo, sDay), ymd(endYr, eMo, eDay), frag(dm));
    }
  }

  // "Month D, YYYY - Month D, YYYY" — year on both sides; the comma may be left out ("September 29 2012 to
  // January 6 2013", the Correr's archive).
  let m = s.match(new RegExp(`(${M}\\s+\\d{1,2}(?:,\\s*|\\s+)\\d{4})${RANGE_SEP}(${M}\\s+\\d{1,2}(?:,\\s*|\\s+)\\d{4})\\b`, 'i'));
  const withComma = d => titleCase(d).replace(/(\d)\s+(\d{4})$/, '$1, $2');
  if (m) return sane(parseMonthDay(withComma(m[1]), null) || '', parseMonthDay(withComma(m[2]), null) || '', frag(m));

  // "Month D - Month D, YYYY": the opening year is worked out (startYearFor).
  m = s.match(new RegExp(`(${M})\\s+(\\d{1,2})${RANGE_SEP}(${M})\\s+(\\d{1,2}),\\s*(\\d{4})`, 'i'));
  if (m && plausibleYear(m[5])) {
    const endYr = parseInt(m[5], 10);
    const sMo = monthNum(m[1]), eMo = monthNum(m[3]);
    if (sMo && eMo) {
      const sDay = parseInt(m[2], 10), eDay = parseInt(m[4], 10);
      const startYr = startYearFor(sMo, sDay, eMo, eDay, endYr);
      return sane(ymd(startYr, sMo, sDay), ymd(endYr, eMo, eDay), frag(m));
    }
  }

  // "Month D - D, YYYY": one month, day only on the closing side (Acquavella).
  m = s.match(new RegExp(`(${M})\\s+(\\d{1,2})${RANGE_SEP}(\\d{1,2}),\\s*(\\d{4})`, 'i'));
  if (m && plausibleYear(m[4])) {
    const mo = monthNum(m[1]);
    if (mo) return sane(ymd(m[4], mo, m[2]), ymd(m[4], mo, m[3]), frag(m));
  }

  // ── A range whose closing side is not a date ("Aug 1, 2026-Summer 2027", "-ongoing";
  // MoMA; "January 30, 2027-January 2028", the Met). Caught HERE, above the single-date rule, which wrote the opening date into
  // the closing column. Only the opening date is written; the season's year is kept as
  // `latestYear`, a lookback bound. MO-001 to MO-010.
  m = s.match(new RegExp(
    `(${M}\\s+\\d{1,2},\\s*\\d{4})${RANGE_SEP}` +
    `(?:(${SEASON}|${M})\\s+(\\d{4})|(ongoing|present|tbc|tba))`, 'i'));
  if (m) {
    const start = parseMonthDay(titleCase(m[1]), null) || '';
    if (start) {
      const seasonYear = m[3] && plausibleYear(m[3]) ? +m[3] : null;
      return {
        start, end: '',
        ...(seasonYear ? { latestYear: seasonYear } : {}),
        shownText: m[0].trim(),
        shownWhy: m[2]
          ? `the venue gives a ${monthNum(m[2]) ? 'month' : 'season'}, not a closing date`
          : 'the venue has not announced a closing date',
        raw: frag(m),
      };
    }
  }

  // ── A month and day, no year, with a preposition ("Through Oct 4", "Ongoing from Oct
  // 19"; MoMA). The year is derived: the next occurrence of that day — a current listing
  // cannot mean last year. `today` is a parameter so fixtures can pin it.
  if (looseSingles) {
    const today = opts.today instanceof Date ? opts.today : new Date();
    const nextOccurrence = (mo, day) => {
      const y = today.getUTCFullYear();
      const thisYear = Date.UTC(y, mo - 1, day);
      const cutoff = Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate());
      return thisYear >= cutoff ? y : y + 1;
    };

    m = s.match(new RegExp(`\\b(?:till|until|through|thru)\\s+(${M})\\s+(\\d{1,2})\\b(?!,?\\s*\\d{4})`, 'i'));
    if (m) {
      const mo = monthNum(m[1]), day = parseInt(m[2], 10);
      if (mo) return { start: '', end: ymd(nextOccurrence(mo, day), mo, day), raw: frag(m) };
    }

    m = s.match(new RegExp(`\\b(?:ongoing from|from|opens?|opening)\\s+(${M})\\s+(\\d{1,2})\\b(?!,?\\s*\\d{4})`, 'i'));
    if (m) {
      const mo = monthNum(m[1]), day = parseInt(m[2], 10);
      if (mo) return { start: ymd(nextOccurrence(mo, day), mo, day), end: '', raw: frag(m) };
    }
  }

  // Single "Month D, YYYY" — treat as the end date (open until).
  // Bare, with no preposition to anchor it, so it is a listing-card rule only.
  if (looseSingles) {
    m = s.match(new RegExp(`(${M}\\s+\\d{1,2},\\s*\\d{4})`, 'i'));
    if (m) return { start: '', end: parseMonthDay(titleCase(m[1]), null) || '', raw: frag(m) };
  }

  // A single day-first date with a preposition (Rijksmuseum): "till 21 March 2027"
  // closes, "from 9 October 2026" opens. After the range patterns, so a range still wins.
  // "Closes 15 November 2026" and Italian "fino al 24 aprile 2026" close too, and so does
  // "Now–" (Cincinnati, Anila Quayyum Agha: the show is already open, its start unprinted).
  m = s.match(new RegExp(`\\b(?:(?:till|until|through|to|closes?|closing|fino\\s+al)\\s+|fino\\s+all['\u2019]\\s*|now\\s*-\\s*)(\\d{1,2})\\s+(${M})\\s+(\\d{4})`, 'i'));
  if (m && plausibleYear(m[3])) {
    const mo = monthNum(m[2]);
    if (mo) return { start: '', end: ymd(m[3], mo, m[1]), raw: frag(m) };
  }

  // The same with a dotted date: "Until 25.10.2026" (Kunsthaus Zürich), "bis 25.10.2026".
  m = s.match(/\b(?:till|until|through|closes?|closing|bis|fino\s+al)\s+(\d{1,2})\.(\d{1,2})\.(\d{4})\b/i);
  if (m && plausibleYear(m[3])) {
    const order = numberOrder([[+m[1], +m[2]]], opts.venue);
    if (order === 'day' || order === 'month') {
      const x = byOrder(order, +m[1], +m[2]);
      return { start: '', end: ymd(m[3], x.mon, x.day), raw: frag(m) };
    }
    if (!order && !unknown) unknown = { start: '', end: '', orderUnknown: true, shownText: frag(m), raw: frag(m) };
  }

  // The same, month first: "Through January 10, 2027", "Closes November 15, 2026".
  m = s.match(new RegExp(`\\b(?:(?:till|until|through|thru|closes?|closing)\\s+|now\\s*-\\s*)(${M})\\s+(\\d{1,2}),?\\s*(\\d{4})`, 'i'));
  if (m && plausibleYear(m[3])) {
    const mo = monthNum(m[1]);
    if (mo) return { start: '', end: ymd(m[3], mo, m[2]), raw: frag(m) };
  }

  // "since", and a day written "11." the German way (KHM). Only WITH a year: the
  // yearless forms below take the NEXT such date, right for "from", wrong for "since".
  m = s.match(new RegExp(`\\b(from|since|opens?|opening|dal|dall['\u2019]?)\\s*(\\d{1,2})\\.?\\s+(${M})\\s+(\\d{4})`, 'i'));
  if (m && plausibleYear(m[4])) {
    const mo = monthNum(m[3]);
    if (mo) return { start: ymd(m[4], mo, m[2]), end: '', raw: frag(m) };
  }

  // "Month YYYY" / "Month / YYYY" (Borghese): a start month, end unknown. The loosest
  // rule in the file — listing cards only.
  // The quote keeps the word before it ("until September 2026"): it says which side of the run the
  // month is, for the app's assumed date (assumedDates).
  if (looseSingles) {
    m = s.match(new RegExp(`(?:\\b${SIDE_WORD}\\s+)?(${M})\\s*\\/?\\s*(\\d{4})`, 'i'));
    if (m && plausibleYear(m[2])) {
      const mo = monthNum(m[1]);
      // No day is written (never the 1st — that invents a date); the year is kept as a
      // lookback bound.
      if (mo) return {
        start: '', end: '', latestYear: +m[2],
        shownText: m[0].trim(),
        shownWhy: 'no day is published, only the month and year',
        raw: frag(m),
      };
    }
  }

  // A season and a year ("Summer 2022"): never a date, but a published bound (latestYear).
  if (looseSingles) {
    m = s.match(new RegExp(`(?:\\b${SIDE_WORD}\\s+)?\\b(?:${SEASON})\\s+(\\d{4})\\b`, 'i'));
    if (m && plausibleYear(m[1])) return {
      start: '', end: '', latestYear: +m[1],
      shownText: m[0].trim(),
      shownWhy: 'only a season and a year are published',
      raw: frag(m),
    };
  }

  return unknown || { start: '', end: '', raw: '' };
}

// Plausible exhibition years: wide enough for any archive a venue still lists, narrow
// enough that a lifespan ("Caravaggio (1571-1610)") never reads as a run.
const PLAUSIBLE_YEAR_MIN = 1990;
const PLAUSIBLE_YEAR_MAX = 2035;
let yearFloor = PLAUSIBLE_YEAR_MIN;   // lowered only while findDateRange runs with anyYear

function plausibleYear(y) {
  const n = parseInt(y, 10);
  return n >= yearFloor && n <= PLAUSIBLE_YEAR_MAX;
}

// The note quotes each branch's own MATCH, capped (frag), never its input — a whole
// page once landed in one note. Q-100 to Q-102.
function frag(m) { return m && m[0] ? String(m[0]).replace(/\s+/g, ' ').trim().slice(0, 120) : ''; }

// A range that runs backwards keeps only its end date (the lookback tests the end).
function sane(start, end, raw) {
  if (start && end && start > end) return { start: '', end, raw };
  return { start, end, raw };
}

/**
 * A day and month printed with NO year (Rijksmuseum's past pages): unusable, but the
 * note says it was there rather than "no date found". Requiring the year to be ABSENT
 * keeps photo captions ("April 1994") out.
 */
function unusableDateText(text) {
  if (!text) return '';
  const s = String(text).replace(/[‐-―−⁃]/g, '-').replace(/\s+/g, ' ');
  const M = MONTH_PATTERN;
  // The leading \.? matters: an abbreviated month can match without its full
  // stop ("Sept" out of "Sept."), and the year test would then be looking at
  // ". 2024" and conclude there was no year.
  const NO_YEAR = '(?!\\.?\\s*,?\\s*\\d{4})';
  // A range is more use to her than one end of it, so look for those first.
  const patterns = [
    new RegExp(`\\d{1,2}\\s+${M}${RANGE_SEP}\\d{1,2}\\s+${M}${NO_YEAR}`, 'i'),
    new RegExp(`${M}\\s+\\d{1,2}${RANGE_SEP}${M}\\s+\\d{1,2}${NO_YEAR}`, 'i'),
    new RegExp(`\\b(?:until|till|through|from)\\s+\\d{1,2}\\s+${M}${NO_YEAR}`, 'i'),
    new RegExp(`\\b(?:until|till|through|from)\\s+${M}\\s+\\d{1,2}${NO_YEAR}`, 'i'),
    new RegExp(`\\d{1,2}\\s+${M}${NO_YEAR}`, 'i'),
  ];
  for (const re of patterns) {
    const m = s.match(re);
    if (m) return m[0].trim();
  }
  return '';
}

/**
 * Find an exhibition's run inside prose ("From June 10 to September 14, 2025, Galleria
 * Borghese presents…"). Guards: a month NAME beside the number, and a plausible year.
 * hintYear supplies a missing year from the listing. Returns the matched sentence, so a
 * wrong grab shows in the notes.
 */
function findDateRangeInProse(text, hintYear, venue) {
  // The extension rule runs here too: the parsers must not diverge (Giorgio Armani's
  // extended run lost its opening date when only one knew about extensions).
  return applyExtension(findDateRangeInProseCore(text, hintYear, venue), text, venue);
}

function findDateRangeInProseCore(text, hintYear, venue) {
  if (!text) return { start: '', end: '', raw: '' };
  const s = String(text).replace(/[–—]/g, '-').replace(ORDINAL_SUFFIX, '$1').replace(GERMAN_DAY_DOT, '$1 ').replace(/\s+/g, ' ');
  const M = MONTH_PATTERN;
  const SEP = '(?:\\s*(?:-|t/m|to|until|through|till)\\s*(?:running\\s+)?)';

  // Day-first, as Borghese writes its prose ("From 20 January to 22 February 2026");
  // the year on the end side only, or on both.
  let dm = s.match(new RegExp(
    `(\\d{1,2})\\s+(${M})(?:\\s+(\\d{4}))?[^.]{0,40}?${SEP}(\\d{1,2})\\s+(${M})\\s+(\\d{4})`, 'i'));
  if (dm && plausibleYear(dm[6])) {
    const endYr = parseInt(dm[6], 10);
    const sMo = monthNum(dm[2]), eMo = monthNum(dm[5]);
    if (sMo && eMo) {
      const sDay = parseInt(dm[1], 10), eDay = parseInt(dm[4], 10);
      // See the note in findDateRange: a published-but-implausible opening year
      // refuses the range rather than being replaced by the closing year.
      if (dm[3] && !plausibleYear(dm[3])) return { start: '', end: '', raw: '' };
      const startYr = dm[3] ? parseInt(dm[3], 10)
                            : startYearFor(sMo, sDay, eMo, eDay, endYr);
      return sane(ymd(startYr, sMo, sDay), ymd(endYr, eMo, eDay), dm[0].slice(0, 120));
    }
  }

  // "From June 10 to September 14, 2025"  /  "March 17 ... until May 10, 2026"
  let m = s.match(new RegExp(
    `(${M})\\s+(\\d{1,2})(?:,\\s*(\\d{4}))?[^.]{0,40}?${SEP}(${M})\\s+(\\d{1,2}),?\\s*(\\d{4})`, 'i'));
  if (m && plausibleYear(m[6])) {
    const endYr = parseInt(m[6], 10);
    const sMo = monthNum(m[1]), eMo = monthNum(m[4]);
    if (sMo && eMo) {
      const sDay = parseInt(m[2], 10), eDay = parseInt(m[5], 10);
      // Same rule for the month-first form: "Mimmo Jodice (March 29, 1934 -
      // October 27, 2025)" must refuse, not borrow the closing year.
      if (m[3] && !plausibleYear(m[3])) return { start: '', end: '', raw: '' };
      const startYr = m[3] ? parseInt(m[3], 10)
                           : startYearFor(sMo, sDay, eMo, eDay, endYr);
      return sane(ymd(startYr, sMo, sDay), ymd(endYr, eMo, eDay), m[0].slice(0, 120));
    }
  }

  // Day-first, no year anywhere ("5 June to 25 October", Rijksmuseum): only with the
  // listing's year.
  if (hintYear && plausibleYear(hintYear)) {
    dm = s.match(new RegExp(`(\\d{1,2})\\s+(${M})[^.]{0,40}?${SEP}(\\d{1,2})\\s+(${M})(?!\\.?\\s*,?\\s*\\d{4})`, 'i'));
    if (dm) {
      const sMo = monthNum(dm[2]), eMo = monthNum(dm[4]);
      if (sMo && eMo) {
        // A run that crosses new year ends in the following year. Same test as
        // startYearFor, read from the other end: the year we hold is the start's.
        const sDay = parseInt(dm[1], 10), eDay = parseInt(dm[3], 10);
        const endYr = startYearFor(sMo, sDay, eMo, eDay, Number(hintYear)) === Number(hintYear)
          ? Number(hintYear)
          : Number(hintYear) + 1;
        return sane(
          ymd(hintYear, sMo, sDay),
          ymd(endYr, eMo, eDay),
          dm[0].slice(0, 120) + ' (year taken from the listing page)');
      }
    }

    // A lone closing date with no year: "Till 29 November".
    let one = s.match(new RegExp(`\\b(till|until|through)\\s+(\\d{1,2})\\s+(${M})(?!\\.?\\s*,?\\s*\\d{4})`, 'i'));
    if (one) {
      const mo = monthNum(one[3]);
      if (mo) return { start: '',
        end: ymd(hintYear, mo, one[2]),
        raw: one[0].slice(0, 120) + ' (year taken from the listing page)' };
    }

    // A lone opening date with no year: "From 5 June".
    one = s.match(new RegExp(`\\b(from|opens?|opening|dal|dall['\u2019]?)\\s*(\\d{1,2})\\.?\\s+(${M})(?!\\.?\\s*,?\\s*\\d{4})`, 'i'));
    if (one) {
      const mo = monthNum(one[3]);
      if (mo) return {
        start: ymd(hintYear, mo, one[2]),
        end: '', raw: one[0].slice(0, 120) + ' (year taken from the listing page)' };
    }
  }

  // Same shape but no year anywhere: "From March 26 to June 23".
  // Only usable when the listing page told us which year this show belongs to.
  // The closing day is never cut in half: "December 30, 2040" is no "December 3" (d'Orsay).
  if (hintYear && plausibleYear(hintYear)) {
    m = s.match(new RegExp(`(${M})\\s+(\\d{1,2})[^.]{0,40}?${SEP}(${M})\\s+(\\d{1,2})(?!\\d)(?!\\s*,?\\s*\\d{4})`, 'i'));
    if (m) {
      const sMo = monthNum(m[1]), eMo = monthNum(m[3]);
      if (sMo && eMo) {
        // A run that crosses new year ends in the following year.
        const sDay = parseInt(m[2], 10), eDay = parseInt(m[4], 10);
        const endYr = startYearFor(sMo, sDay, eMo, eDay, Number(hintYear)) === Number(hintYear)
          ? Number(hintYear)
          : Number(hintYear) + 1;
        return sane(
          ymd(hintYear, sMo, sDay),
          ymd(endYr, eMo, eDay),
          m[0].slice(0, 120) + ' (year taken from listing page)');
      }
    }
  }

  // Last resort: the listing parser's CORE (ranges and preposition dates only), so any
  // pattern either parser knows serves both. The core, not the wrapper — applying the
  // extension twice put Gricci and Lotto a year late.
  const viaListing = findDateRangeCore(s, { looseSingles: false, venue });
  if (viaListing.start || viaListing.end) return viaListing;

  return { start: '', end: '', raw: '' };
}

function titleCase(str) {
  return str.replace(/([A-Za-z]+)/g, w => w[0].toUpperCase() + w.slice(1).toLowerCase());
}

// ── Titles typed in capitals ──────────────────────────────────────────────────
/**
 * A title a venue TYPES in capitals, in ordinary capitals (the Ashmolean, Borghese,
 * Munich's Pinakotheken by link; docs/scraper.md). Shared with the app, one copy.
 *
 * Only a title with no lower-case word is touched: a word of two or more letters, no
 * digit ("1960s" and "x" are not evidence). Each word: first letter capital, rest small;
 * small joining words and name particles ("da", "van") stay small unless they open the
 * title or follow a colon or dash. Roman numerals stay capitals ("Bandō Tamasaburō V").
 * "20TH-CENTURY" → "20th-Century"; "O'KEEFFE" → "O'Keeffe". A styled name ("Ashmolean
 * NOW") comes out ordinary.
 */
const SMALL_WORDS = new Set(['a', 'an', 'the', 'and', 'or', 'nor', 'but', 'of', 'in', 'on', 'at', 'to', 'for', 'by', 'with', 'from', 'as', 'into', 'over', 'upon', 'via', 'vs', 'x', 'von',
  'van', 'da', 'de', 'di', 'del', 'della', 'du', 'e']);
const ROMAN = /^(?=[IVXLC]+$)C{0,3}(XC|XL|L?X{0,3})(IX|IV|V?I{0,3})$/;
function titleFromCaps(title) {
  const t = String(title || '');
  const words = t.match(/[\p{L}\p{N}]+/gu) || [];
  const judged = words.filter(w => w.length >= 2 && !/\d/.test(w));
  if (!judged.length || judged.some(w => w !== w.toUpperCase())) return t;
  let startOfPhrase = true;
  // Word positions, so a token can tell whether it ends its phrase.
  const tokens = t.match(/[\p{L}\p{N}'’]+|[^\p{L}\p{N}'’]+/gu) || [];
  let at = -1;
  const lastOfPhrase = () => {
    for (let k = at + 1; k < tokens.length; k++) {
      if (/[\p{L}\p{N}]/u.test(tokens[k])) return false;
      if (/[:–—(]|\s-\s/.test(tokens[k])) return true;
    }
    return true;
  };
  return t.replace(/[\p{L}\p{N}'’]+|[^\p{L}\p{N}'’]+/gu, tok => {
    at++;
    if (!/[\p{L}\p{N}]/u.test(tok)) {
      if (/[:–—]|\s-\s/.test(tok)) startOfPhrase = true;
      return tok;
    }
    const first = startOfPhrase; startOfPhrase = false;
    // A numeral stays capitals: "Bandō Tamasaburō V", "Henry VIII and…".
    // Mid-phrase a single letter is a word, and so are the numeral-shaped
    // names "LI" and "LIV" ("LI JIN" is Li Jin); at a phrase's end they count.
    if (ROMAN.test(tok) && tok !== 'I' && (lastOfPhrase() || (tok.length >= 2 && !/^(LI|LIV)$/.test(tok)))) return tok;
    const low = tok.toLowerCase();
    if (!first && SMALL_WORDS.has(low)) return low;
    // Pieces joined by an apostrophe: O'KEEFFE → O'Keeffe, RUSKIN'S → Ruskin's.
    return low.split(/(['’])/).map((part, i, all) => {
      if (i === 0) return part.replace(/^(\d*)(\p{L})/u, (m, d, c) => d ? d + c : c.toUpperCase());
      if (/['’]/.test(part)) return part;
      return all[0].length === 1 && part.length > 1 ? part[0].toUpperCase() + part.slice(1) : part;
    }).join('');
  }).replace(/(^|[-–])(\p{Ll})/gu, (m, d, c) => d === '' ? m : d + c.toUpperCase())
    .replace(/^(\p{Ll})/u, c => c.toUpperCase());
}

// Capitals judged per part: a title can type its name in capitals and its subtitle in
// ordinary letters ("KABUKI KIMONO: Costumes of Bandō Tamasaburō V"), or the reverse
// ("Rachel Ruysch: NATURE INTO ART").
function capsTitleParts(title) {
  return String(title).split(/(\s*[:–—]\s*)/).map((seg, i) => i % 2 ? seg : titleFromCaps(seg)).join('');
}

// The swept venues that type their titles in capitals (read.titleCaps on the register; her decisions; docs/venues.md): code writes
// ordinary capitals, and at the Borghese the full stop between name and subtitle becomes an em dash
// ("Louise Bourgeois — Unconscious Memories"). One copy: the sweep's recipes take it (`capsTitleRule`)
// and Add by link files the same title for the same venue.
const SWEPT_CAPS_TITLES = Object.fromEntries(REGISTER.filter(v => v.read.titleCaps).map(v => [v.id, v.read.titleCaps === 'stopToDash' ? { stopToDash: true } : {}]));
function capsTitleRule(code) {
  const r = SWEPT_CAPS_TITLES[code];
  return r ? { capsTitles: true, ...(r.stopToDash ? { stopToDash: true } : {}) } : {};
}
// A venue with several galleries (read.places on its register entry): a gallery tacked onto the title
// after a dash ("… – Acquavella Palm Beach", "… – Lévy Gorvy Dayan, London") is not part of the title
// (her decision). A gallery in brackets, the sweep's mark of a show run in two, stays.
const foldPlace = s => foldLetters(s);
function withoutPlaceTail(code, title) {
  const e = REGISTER.find(v => v.id === code);
  if (!e || !e.read.places.length || !title) return title;
  const t = String(title), m = /\s+[-\u2013\u2014]\s+([^-\u2013\u2014()]+)$/.exec(t);
  if (!m) return title;
  const owner = foldPlace(e.read.placeOwner || '');
  let tail = foldPlace(m[1]).trim();
  if (owner && tail.startsWith(owner)) tail = tail.slice(owner.length).replace(/^,?\s+/, '');
  return e.read.places.some(p => foldPlace(p) === tail) ? t.slice(0, m.index).trim() : title;
}
// A swept venue's title as the sweep writes it: a gallery tacked onto it taken off, the em dash first
// where the venue takes one, then ordinary capitals for a title typed wholly in them.
function sweptVenueTitle(code, title) {
  title = withoutPlaceTail(code, title);
  const r = SWEPT_CAPS_TITLES[code];
  if (!r || !title) return title;
  return titleFromCaps(r.stopToDash ? String(title).replace(/\.\s+(?=\S)/g, ' — ') : title);
}

// The note on a row with no dates anywhere: the sweep writes it and Add by link copies it word for
// word (her decision).
const NO_DATES_NOTE = "No closing date found anywhere on the venue's pages.";
// The note on a row whose page prints a date it cannot be read as one (months only, a season, no year):
// what the page shows, quoted, and why — the dates left blank, a day never invented. One copy, the sweep's
// and Add by link's.
function shownOnlyNote(shown, why) {
  return `The venue's page shows only "${shown}" for this exhibition's dates — ${why || 'no year is published anywhere'}.`;
}
// The quoted words back out of that note, for the app (assumedDates): the note is the CSV's only carrier.
function shownInNote(notes) {
  const m = String(notes || '').match(/The venue's page shows only "([^"]+)" for this exhibition's dates/);
  return m ? m[1] : '';
}

// ── Assumed dates (her decision; docs/app.md, "Assumed dates") ── A month or season with no day, on
// one side of the run, is read as that month's or season's first day (opening) or last day (closing),
// and the venue's own words are kept to show beside it. The side is the word before it ("Through Spring
// 2027", "Opens Spring 2027", "until September 2026") or the dash after a real opening date ("Aug 1,
// 2026-Summer 2027"), right before it. No such word ("Spring 2027", "late Spring 2027"), no year: nothing
// assumed. Seasons follow the
// hemisphere. A season across new year (northern winter, southern summer) is fixed by the other date: a
// closing one is the first such February after the opening, an opening one the last such December
// before the closing; with no other date, nothing is assumed.
const SEASON_MONTHS = {
  north: { spring: [3, 5], summer: [6, 8], autumn: [9, 11], fall: [9, 11], winter: [12, 2] },
  south: { spring: [9, 11], summer: [12, 2], autumn: [3, 5], fall: [3, 5], winter: [6, 8] },
};
const lastDay = (y, m) => ymd(y, m, new Date(Date.UTC(y, m, 0)).getUTCDate());
const capWord = w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase();
function assumedDates(shown, opts = {}) {
  const s = String(shown || '').replace(/[‐-―−⁃]/g, '-').replace(/\s+/g, ' ').trim();
  const start = opts.start || '', end = opts.end || '';
  const re = new RegExp(`(?:\\b(${SIDE_WORD})\\s+|(?<!\\p{L})(-)\\s*)?\\b(${SEASON}|${MONTH_PATTERN})\\s*\\/?\\s*(\\d{4})\\b`, 'iu');
  const m = s.match(re);
  if (!m || !plausibleYear(m[4])) return null;
  const word = m[1] ? m[1].toLowerCase() : '';
  const side = new RegExp(`^(?:${END_WORD})$`).test(word) ? 'end'
    : new RegExp(`^(?:${START_WORD})$`).test(word) ? 'start'
    : m[2] && start ? 'end' : '';
  if (!side || (side === 'end' ? end : start)) return null;
  const y = +m[4], name = m[3].toLowerCase().replace(/\.$/, '');
  const season = SEASON_MONTHS[opts.southern ? 'south' : 'north'][name];
  let date = '';
  if (season) {
    const [first, last] = season, across = first > last;
    if (side === 'end') {
      if (!across) date = lastDay(y, last);
      else if (start) date = [lastDay(y, last), lastDay(y + 1, last)].find(d => d && d >= start) || '';
    } else {
      if (!across) date = ymd(y, first, 1);
      else if (end) date = [ymd(y, first, 1), ymd(y - 1, first, 1)].find(d => d && d <= end) || '';
    }
  } else {
    const mo = monthNum(name);
    if (mo) date = side === 'end' ? lastDay(y, mo) : ymd(y, mo, 1);
  }
  if (!date) return null;
  const s2 = side === 'start' ? date : start, e2 = side === 'end' ? date : end;
  if (s2 && e2 && s2 > e2) return null;
  const words = (word ? capWord(m[1]) + ' ' : '') + capWord(m[3]) + ' ' + m[4];
  return side === 'end' ? { end: date, endShown: words } : { start: date, startShown: words };
}

module.exports = {
  NO_DATES_NOTE,
  DATE_ORDER,
  SPACED_YEAR_VENUES,
  withoutPlaceTail,
  ORDER_UNKNOWN_NOTE,
  numberOrder,
  SWEPT_CAPS_TITLES,
  capsTitleRule,
  sweptVenueTitle,
  shownOnlyNote,
  shownInNote,
  assumedDates,
  MONTHS,
  WEEKDAY_PREFIX_SRC,
  ORDINAL_SUFFIX,
  MONTH_PATTERN,
  monthNum,
  ymd,
  startYearFor,
  parseMonthDay,
  RANGE_SEP,
  WEEKDAY_PREFIX,
  stripWeekdays,
  EXTENDED_TO,
  applyExtension,
  readDayMonth,
  precedingDate,
  extensionNote,
  CLOSED_EARLY,
  closedEarly,
  closedEarlyNote,
  dayText,
  findDateRange,
  findDateRangeCore,
  PLAUSIBLE_YEAR_MIN,
  PLAUSIBLE_YEAR_MAX,
  plausibleYear,
  frag,
  sane,
  unusableDateText,
  findDateRangeInProse,
  findDateRangeInProseCore,
  titleCase,
  titleFromCaps,
  capsTitleParts,
};
