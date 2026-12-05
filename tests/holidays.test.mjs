import test from 'node:test';
import assert from 'node:assert/strict';

import {
  isChristmas,
  isNewYear,
  getHolidayMode,
  getHolidayMessages,
  getHolidayMessageOfTheDay,
  getHolidayTitle,
  CHRISTMAS_MONTH,
  CHRISTMAS_EVE_DAY,
  CHRISTMAS_DAY,
  NEW_YEAR_EVE_MONTH,
  NEW_YEAR_EVE_DAY,
  NEW_YEAR_MONTH,
  NEW_YEAR_DAY,
} from '../src/utils/holidays.js';

test('isChristmas: true on Dec 24 and Dec 25 across many years', () => {
  for (const year of [2025, 2026, 2027, 2028, 2030]) {
    assert.equal(
      isChristmas(new Date(year, CHRISTMAS_MONTH, CHRISTMAS_EVE_DAY, 12, 0, 0)),
      true,
      `expected Dec 24 ${year} to be Christmas`
    );
    assert.equal(
      isChristmas(new Date(year, CHRISTMAS_MONTH, CHRISTMAS_DAY, 12, 0, 0)),
      true,
      `expected Dec 25 ${year} to be Christmas`
    );
  }
});

test('isChristmas: false on boundary and near-miss dates', () => {
  const notChristmas = [
    new Date(2026, 11, 23, 23, 59, 59), // Dec 23 (day before eve)
    new Date(2026, 11, 26, 0, 0, 1), // Dec 26 (Boxing Day)
    new Date(2026, 11, 31, 12, 0, 0), // Dec 31 (New Year's Eve, not Christmas)
    new Date(2026, 0, 1, 12, 0, 0), // Jan 1 (New Year's Day, not Christmas)
    new Date(2026, 11, 5, 12, 0, 0), // Dec 5 (Bajo's birthday, not Christmas)
  ];
  for (const d of notChristmas) {
    assert.equal(isChristmas(d), false, `expected ${d.toDateString()} to NOT be Christmas`);
  }
});

test('isNewYear: true on Dec 31 and Jan 1 across many years', () => {
  for (const year of [2025, 2026, 2027, 2028, 2030]) {
    assert.equal(
      isNewYear(new Date(year, NEW_YEAR_EVE_MONTH, NEW_YEAR_EVE_DAY, 12, 0, 0)),
      true,
      `expected Dec 31 ${year} to be New Year's`
    );
    // Jan 1 of the following year
    assert.equal(
      isNewYear(new Date(year + 1, NEW_YEAR_MONTH, NEW_YEAR_DAY, 12, 0, 0)),
      true,
      `expected Jan 1 ${year + 1} to be New Year's`
    );
  }
});

test('isNewYear: false on boundary and near-miss dates', () => {
  const notNewYear = [
    new Date(2026, 11, 30, 23, 59, 59), // Dec 30 (day before eve)
    new Date(2027, 0, 2, 0, 0, 1), // Jan 2 (day after)
    new Date(2026, 11, 25, 12, 0, 0), // Christmas Day, not New Year's
    new Date(2026, 11, 5, 12, 0, 0), // Bajo's birthday, not New Year's
  ];
  for (const d of notNewYear) {
    assert.equal(isNewYear(d), false, `expected ${d.toDateString()} to NOT be New Year's`);
  }
});

test('preview flags: ?christmas=1 and ?newyear=1 force mode on any day', () => {
  const randomDay = new Date(2026, 6, 15, 12, 0, 0); // July 15
  const dec25 = new Date(2026, 11, 25, 12, 0, 0);
  const dec31 = new Date(2026, 11, 31, 12, 0, 0);

  assert.equal(isChristmas(randomDay, '?christmas=1'), true);
  assert.equal(isChristmas(randomDay, 'christmas=1'), true); // no leading ?
  assert.equal(isChristmas(randomDay, '?x=2&christmas=1&y=3'), true);
  assert.equal(isChristmas(randomDay, '?christmas=0'), false);
  assert.equal(isChristmas(randomDay, '?christmas=false'), false);
  assert.equal(isChristmas(dec25, '?christmas=0'), false);
  assert.equal(isChristmas(randomDay, '?newyear=1'), false);

  assert.equal(isNewYear(randomDay, '?newyear=1'), true);
  assert.equal(isNewYear(randomDay, 'newyear=1'), true); // no leading ?
  assert.equal(isNewYear(randomDay, '?x=2&newyear=1&y=3'), true);
  assert.equal(isNewYear(randomDay, '?newyear=0'), false);
  assert.equal(isNewYear(randomDay, '?newyear=false'), false);
  assert.equal(isNewYear(dec31, '?newyear=0'), false);
  assert.equal(isNewYear(randomDay, '?christmas=1'), false);
});

test('preview flags: ?date=YYYY-MM-DD previews the right holiday', () => {
  const randomDay = new Date(2026, 6, 15, 12, 0, 0);
  const dec25 = new Date(2026, 11, 25, 12, 0, 0);
  assert.equal(isChristmas(randomDay, '?date=2026-12-25'), true);
  assert.equal(isChristmas(randomDay, '?date=2026-12-24'), true);
  assert.equal(isChristmas(randomDay, '?date=2026-12-26'), false);
  assert.equal(isChristmas(dec25, '?date=2026-12-26'), false);
  assert.equal(isChristmas(randomDay, '?date=2026-01-01'), false);
  assert.equal(isNewYear(randomDay, '?date=2026-12-31'), true);
  assert.equal(isNewYear(randomDay, '?date=2027-01-01'), true);
  assert.equal(isNewYear(randomDay, '?date=2026-12-30'), false);
  assert.equal(isNewYear(randomDay, '?date=garbage'), false);
  assert.equal(isNewYear(randomDay, '?date=2026-02-30'), false);
});

test('getHolidayMode: returns the right mode string', () => {
  assert.equal(getHolidayMode(new Date(2026, 6, 15)), '');
  assert.equal(getHolidayMode(new Date(2026, 11, 24)), 'christmas');
  assert.equal(getHolidayMode(new Date(2026, 11, 25)), 'christmas');
  assert.equal(getHolidayMode(new Date(2026, 11, 31)), 'newyear');
  assert.equal(getHolidayMode(new Date(2027, 0, 1)), 'newyear');
  assert.equal(getHolidayMode(new Date(2026, 6, 15), '?christmas=1'), 'christmas');
  assert.equal(getHolidayMode(new Date(2026, 6, 15), '?newyear=1'), 'newyear');
  assert.equal(getHolidayMode(new Date(2026, 6, 15)), '');
});

test('holiday messages feature worms and poop emojis', () => {
  for (const mode of ['christmas', 'newyear']) {
    const messages = getHolidayMessages(mode);
    assert.ok(Array.isArray(messages));
    assert.ok(messages.length > 0);
    for (const m of messages) {
      assert.equal(typeof m, 'string');
      assert.ok(m.length > 0);
      // House policy: worms AND poop must feature 🐛💩
      assert.ok(m.includes('🐛'), `${mode} message missing worm: ${m}`);
      assert.ok(m.includes('💩'), `${mode} message missing poop: ${m}`);
    }
    // Deterministic pick
    const d = new Date(2026, 11, 25);
    assert.equal(
      getHolidayMessageOfTheDay(mode, d),
      messages[d.getDate() % messages.length]
    );
    assert.ok(getHolidayTitle(mode).toLowerCase().includes('bajo'));
    assert.ok(getHolidayTitle(mode).includes('🐛'));
    assert.ok(getHolidayTitle(mode).includes('💩'));
  }
});

test('defaults: called with no args must not throw and return sane values', () => {
  assert.equal(typeof isChristmas(), 'boolean');
  assert.equal(typeof isNewYear(), 'boolean');
  assert.ok(['', 'christmas', 'newyear'].includes(getHolidayMode()));
});
