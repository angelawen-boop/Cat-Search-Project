#!/usr/bin/env node
/*
 * venue_review.js — her venue review page, built from the register (docs/restructure.md, "The venue register").
 *
 *   node build/venue_review.js      writes build/dist/venue_review.html
 *
 *   node build/venue_review.js --published   records the built page as the one now live (after publishing it)
 *
 * Every venue's card name, chip, full names, city and country, with a box for her name; what she types
 * is kept in that page's own store (`names/<id>`) and filed into the register at the next publish
 * (build/build_app.js). Rebuilt by build_app.js at every publish; republished only when it differs from the
 * page last published, whose fingerprint is build/venue_review.published (docs/publishing.md).
 */
'use strict';
const fs = require('fs');
const crypto = require('crypto');
const path = require('path');
const ROOT = path.join(__dirname, '..');
const REVIEW_PAGE = 'https://claude.ai/artifact/RmSC86pu1rkBxsZDtfdA1J';
const OUT = path.join(__dirname, 'dist', 'venue_review.html');
const PUBLISHED = path.join(__dirname, 'venue_review.published');

function rows() {
  delete require.cache[require.resolve(path.join(ROOT, 'venues', 'register.js'))];
  const { VENUES } = require(path.join(ROOT, 'venues', 'register.js'));
  const chipOf = e => e.names.chip === true ? (VENUES.find(x => x.names.group === e.names.group && typeof x.names.chip === 'string') || {}).names.chip
    : e.names.chip || 'Occasional';
  return VENUES.filter(e => e.names.card && e.city !== undefined && (e.names.full || e.names.card) && e.country)
    .map(e => ({ id: e.id, card: e.names.card, chip: chipOf(e), original: e.names.full || e.names.card,
      english: e.names.inEnglish || e.names.full || e.names.card, city: e.city || (e.read.places || []).join(' / '), country: e.country }));
}

function build() {
  const t = fs.readFileSync(path.join(__dirname, 'venue_review_template.html'), 'utf8');
  fs.mkdirSync(path.dirname(OUT), { recursive: true });
  fs.writeFileSync(OUT, t.replace('/*VENUES*/[]', JSON.stringify(rows())).replace('/*PICKS*/[]', '[]'));
  return OUT;
}

// The built page's fingerprint, and whether it differs from the page last published.
const fingerprint = () => crypto.createHash('sha256').update(fs.readFileSync(OUT)).digest('hex');
const lastPublished = () => fs.existsSync(PUBLISHED) ? fs.readFileSync(PUBLISHED, 'utf8').trim() : '';
const changed = () => fingerprint() !== lastPublished();

module.exports = { build, rows, changed, REVIEW_PAGE };
if (require.main === module) {
  if (process.argv.includes('--published')) {
    if (!fs.existsSync(OUT)) { console.error('no built page to record: run node build/build_app.js first'); process.exit(1); }
    fs.writeFileSync(PUBLISHED, fingerprint() + '\n');
    console.log('recorded build/venue_review.published: the venue review page as now live.');
  } else console.log('venue review page: ' + path.relative(process.cwd(), build()) + ', ' + rows().length + ' venues'
    + (changed() ? ', changed since last published.' : ', the same as the page last published.'));
}
