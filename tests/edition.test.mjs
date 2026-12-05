import test from 'node:test';
import assert from 'node:assert/strict';

import { getEditionMode, resolveSiteEdition } from '../src/utils/edition.js';

test('resolveSiteEdition: normal days leave site text and state untouched', () => {
  const normal = resolveSiteEdition(new Date(2026, 6, 15, 12, 0, 0));
  assert.equal(normal.mode, '');
  assert.equal(normal.isFestive, false);
  assert.deepEqual(normal.rootClasses, []);
  assert.equal(normal.twitchLinkText, "Visit Bajo's Smelly Twitch Channel");
  assert.equal(normal.bannerText, '');
  assert.equal(normal.clickText, 'Clickies');
  assert.equal(normal.formText, 'He Also Has Worms');
  assert.equal(normal.title, '');
  assert.deepEqual(normal.photoHats, []);
  assert.equal(normal.poopVisible, false);
  assert.deepEqual(normal.confettiEmojis, []);
});

test('resolveSiteEdition: Dec 5 activates birthday edition with pinned message', () => {
  const dec5 = new Date(2026, 11, 5, 12, 0, 0);
  const edition = resolveSiteEdition(dec5);
  assert.equal(edition.mode, 'birthday');
  assert.equal(edition.isFestive, true);
  assert.ok(edition.rootClasses.includes('birthday-app'));
  assert.ok(edition.bannerText.includes('smells slightly older'));
  assert.equal(edition.photoHats.length, 3);
  assert.equal(edition.poopVisible, true);
  assert.ok(edition.confettiEmojis.includes('💩'));
  assert.ok(edition.title.includes('Happy Birthday Bajo'));
});

test('resolveSiteEdition: ?date=YYYY-12-05 on another day still shows the Dec 5 message', () => {
  const july15 = new Date(2026, 6, 15, 12, 0, 0);
  const edition = resolveSiteEdition(july15, '?date=2025-12-05');
  assert.equal(edition.mode, 'birthday');
  assert.ok(edition.bannerText.includes('smells slightly older'));
});

test('resolveSiteEdition: Christmas and New Year activate automatically and include worms + poop', () => {
  const christmas = resolveSiteEdition(new Date(2026, 11, 25, 12, 0, 0));
  assert.equal(christmas.mode, 'christmas');
  assert.ok(christmas.rootClasses.includes('christmas-app'));
  assert.ok(christmas.bannerText.includes('🐛'));
  assert.ok(christmas.bannerText.includes('💩'));
  assert.equal(christmas.photoHats.length, 3);
  assert.equal(christmas.poopVisible, true);
  assert.ok(christmas.title.includes('Merry Christmas'));

  const newyear = resolveSiteEdition(new Date(2027, 0, 1, 12, 0, 0));
  assert.equal(newyear.mode, 'newyear');
  assert.ok(newyear.rootClasses.includes('newyear-app'));
  assert.ok(newyear.bannerText.includes('🐛'));
  assert.ok(newyear.bannerText.includes('💩'));
  assert.equal(newyear.photoHats.length, 3);
  assert.equal(newyear.poopVisible, true);
  assert.ok(newyear.title.includes('Happy New Year'));
});

test('getEditionMode: preview query flags override Dec 5 so every mode can be tested today', () => {
  const dec5 = new Date(2026, 11, 5, 12, 0, 0);
  assert.equal(getEditionMode(dec5, ''), 'birthday');
  assert.equal(getEditionMode(dec5, '?christmas=1'), 'christmas');
  assert.equal(getEditionMode(dec5, '?newyear=1'), 'newyear');
  assert.equal(getEditionMode(dec5, '?birthday=0'), '');
  assert.equal(getEditionMode(dec5, '?date=2026-12-06'), '');
  assert.equal(getEditionMode(dec5, '?date=2026-12-25'), 'christmas');
  assert.equal(getEditionMode(dec5, '?date=2026-12-31'), 'newyear');
});
