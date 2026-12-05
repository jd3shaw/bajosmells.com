import test from 'node:test';
import assert from 'node:assert/strict';

import { getBirthdayMessages } from '../src/utils/birthday.js';
import { getHolidayMessages } from '../src/utils/holidays.js';
import {
  getEditionMode,
  resolveSiteEdition,
  buildColumnStickers,
  buildConfettiPieces,
} from '../src/utils/edition.js';

function makeSeededRng(seed = 1) {
  let state = (seed * 0x9e3779b9) >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 0x100000000;
  };
}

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
  assert.deepEqual(normal.columnStickers, [[], [], []]);
  assert.deepEqual(normal.confettiPieces, []);
});

test('resolveSiteEdition: Dec 5 activates birthday edition with themed copy and stickers', () => {
  const dec5 = new Date(2026, 11, 5, 12, 0, 0);
  const edition = resolveSiteEdition(dec5, '', makeSeededRng(42));
  assert.equal(edition.mode, 'birthday');
  assert.equal(edition.isFestive, true);
  assert.ok(edition.rootClasses.includes('birthday-app'));
  assert.ok(getBirthdayMessages().includes(edition.bannerText));
  assert.equal(edition.photoHats.length, 3);
  assert.equal(edition.columnStickers.length, 3);
  assert.equal(edition.confettiPieces.length, 28);
  assert.equal(edition.poopVisible, true);
  assert.ok(edition.confettiEmojis.includes('💩'));
  assert.ok(edition.title.includes('Happy Birthday Bajo'));
});

test('resolveSiteEdition: ?date=YYYY-12-05 resolves effective date on any day', () => {
  const july15 = new Date(2026, 6, 15, 12, 0, 0);
  const edition = resolveSiteEdition(july15, '?date=2025-12-05', makeSeededRng(7));
  assert.equal(edition.mode, 'birthday');
  assert.equal(edition.effectiveDate.getMonth(), 11);
  assert.equal(edition.effectiveDate.getDate(), 5);
  assert.ok(getBirthdayMessages().includes(edition.bannerText));
});

test('resolveSiteEdition: Christmas and New Year activate automatically and include worms + poop', () => {
  const christmas = resolveSiteEdition(new Date(2026, 11, 25, 12, 0, 0), '', makeSeededRng(11));
  assert.equal(christmas.mode, 'christmas');
  assert.ok(christmas.rootClasses.includes('christmas-app'));
  assert.ok(getHolidayMessages('christmas').includes(christmas.bannerText));
  assert.ok(christmas.bannerText.includes('🐛'));
  assert.ok(christmas.bannerText.includes('💩'));
  assert.equal(christmas.columnStickers.length, 3);
  assert.ok(christmas.title.includes('Merry Christmas'));

  const newyear = resolveSiteEdition(new Date(2027, 0, 1, 12, 0, 0), '', makeSeededRng(22));
  assert.equal(newyear.mode, 'newyear');
  assert.ok(newyear.rootClasses.includes('newyear-app'));
  assert.ok(getHolidayMessages('newyear').includes(newyear.bannerText));
  assert.ok(newyear.bannerText.includes('🐛'));
  assert.ok(newyear.bannerText.includes('💩'));
  assert.equal(newyear.columnStickers.length, 3);
  assert.ok(newyear.title.includes('Happy New Year'));
});

test('resolveSiteEdition: refreshing produces varied messages and emoji positions across themes', () => {
  const dates = [
    [new Date(2026, 11, 5, 12, 0, 0), ''],
    [new Date(2026, 11, 25, 12, 0, 0), ''],
    [new Date(2027, 0, 1, 12, 0, 0), ''],
  ];

  for (const [date, search] of dates) {
    const banners = new Set();
    const stickerCoords = new Set();
    const confettiLefts = new Set();
    for (let seed = 1; seed <= 25; seed += 1) {
      const edition = resolveSiteEdition(date, search, makeSeededRng(seed));
      banners.add(edition.bannerText);
      const firstTop = edition.columnStickers[0][0].style;
      stickerCoords.add(`${firstTop['--sticker-top']},${firstTop['--sticker-left']},${firstTop['--sticker-size']}`);
      confettiLefts.add(edition.confettiPieces[0].style.left);
    }
    assert.ok(banners.size > 1, `expected varied banner messages across refreshes for ${date.toDateString()}`);
    assert.ok(stickerCoords.size > 1, `expected varied sticker positions across refreshes for ${date.toDateString()}`);
    assert.ok(confettiLefts.size > 1, `expected varied confetti positions across refreshes for ${date.toDateString()}`);
  }

  // Real default Math.random also produces fresh banners and positions across refreshes
  const liveBanners = new Set();
  const livePositions = new Set();
  for (let i = 0; i < 30; i += 1) {
    const edition = resolveSiteEdition(new Date(2026, 11, 5, 12, 0, 0), '');
    liveBanners.add(edition.bannerText);
    livePositions.add(edition.columnStickers[0][0].style['--sticker-left']);
  }
  assert.ok(liveBanners.size > 1, 'expected default Math.random to vary birthday banner messages');
  assert.ok(livePositions.size > 1, 'expected default Math.random to vary sticker positions');
});

test('buildColumnStickers & buildConfettiPieces: stay within safe layout bounds', () => {
  const stickers = buildColumnStickers(['🎩', '🎂'], ['💩'], 3, makeSeededRng(99));
  assert.equal(stickers.length, 3);
  for (let col = 0; col < 3; col += 1) {
    assert.equal(stickers[col].length, 3);
    assert.equal(stickers[col][1].emoji, '💩');
    // Middle column side sticker stays outside center Clickies zone (30%-70%)
    if (col === 1) {
      const sideLeft = Number.parseInt(stickers[1][2].style['--sticker-left'], 10);
      assert.ok(sideLeft <= 26 || sideLeft >= 72, `expected middle side sticker clear of center, got ${sideLeft}%`);
    }
  }
  const confetti = buildConfettiPieces(['🎉', '💩'], makeSeededRng(99));
  assert.equal(confetti.length, 28);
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
