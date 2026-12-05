import test from 'node:test';
import assert from 'node:assert/strict';

import {
  isBajoBirthday,
  parseQuery,
  getBirthdayMessages,
  getBirthdayMessageOfTheDay,
  getBirthdayTitle,
  BIRTHDAY_MONTH,
  BIRTHDAY_DAY,
} from '../src/utils/birthday.js';

test('isBajoBirthday: true on December 5th across many years', () => {
  for (const year of [1999, 2000, 2024, 2025, 2026, 2028, 2030]) {
    const dec5 = new Date(year, BIRTHDAY_MONTH, BIRTHDAY_DAY, 12, 0, 0);
    assert.equal(
      isBajoBirthday(dec5),
      true,
      `expected Dec 5 ${year} to be Bajo's birthday`
    );
  }
});

test('isBajoBirthday: false on boundary and near-miss dates', () => {
  const notBirthday = [
    new Date(2025, 11, 4, 23, 59, 59), // Dec 4 (day before)
    new Date(2025, 11, 6, 0, 0, 1), // Dec 6 (day after)
    new Date(2025, 0, 5, 12, 0, 0), // Jan 5 (month off by one trap)
    new Date(2025, 10, 5, 12, 0, 0), // Nov 5
    new Date(2025, 11, 5 - 1, 12, 0, 0), // Dec 4 again
    new Date(2024, 1, 29, 12, 0, 0), // leap day
  ];
  for (const d of notBirthday) {
    assert.equal(isBajoBirthday(d), false, `expected ${d.toDateString()} to NOT be birthday`);
  }
});

test('isBajoBirthday: preview flag ?birthday=1 forces birthday mode', () => {
  const randomDay = new Date(2025, 6, 15, 12, 0, 0); // July 15
  assert.equal(isBajoBirthday(randomDay, '?birthday=1'), true);
  assert.equal(isBajoBirthday(randomDay, 'birthday=1'), true); // no leading ?
  assert.equal(isBajoBirthday(randomDay, '?x=2&birthday=1&y=3'), true);
});

test('isBajoBirthday: preview flag ?date=YYYY-12-05 works on any day', () => {
  const randomDay = new Date(2025, 6, 15, 12, 0, 0);
  assert.equal(isBajoBirthday(randomDay, '?date=2025-12-05'), true);
  assert.equal(isBajoBirthday(randomDay, '?date=1999-12-05'), true);
  // Non-Dec-5 dates in the flag do NOT enable birthday mode
  assert.equal(isBajoBirthday(randomDay, '?date=2025-12-04'), false);
  assert.equal(isBajoBirthday(randomDay, '?date=2025-01-05'), false);
  assert.equal(isBajoBirthday(randomDay, '?date=garbage'), false);
});

test('isBajoBirthday: explicit off flags do not force mode and override Dec 5', () => {
  const randomDay = new Date(2025, 6, 15, 12, 0, 0);
  const dec5 = new Date(2026, 11, 5, 12, 0, 0);
  assert.equal(isBajoBirthday(randomDay, '?birthday=0'), false);
  assert.equal(isBajoBirthday(randomDay, '?birthday=false'), false);
  assert.equal(isBajoBirthday(randomDay, '?other=1'), false);
  assert.equal(isBajoBirthday(dec5, '?birthday=0'), false);
  assert.equal(isBajoBirthday(dec5, '?birthday=false'), false);
  assert.equal(isBajoBirthday(dec5, '?date=2026-12-06'), false);
  assert.equal(isBajoBirthday(randomDay, '?date=2026-02-30'), false);
});

test('isBajoBirthday: defaults to now when called with no args', () => {
  // Pure default-argument behaviour: must not throw and must return a boolean.
  assert.equal(typeof isBajoBirthday(), 'boolean');
});

test('parseQuery: handles leading ? and multiple params', () => {
  assert.deepEqual(parseQuery(''), {});
  assert.deepEqual(parseQuery('?a=1&b=2'), { a: '1', b: '2' });
  assert.deepEqual(parseQuery('a=1'), { a: '1' });
});

test('birthday messages are jokey strings', () => {
  const messages = getBirthdayMessages();
  assert.ok(Array.isArray(messages));
  assert.ok(messages.length > 0);
  for (const m of messages) {
    assert.equal(typeof m, 'string');
    assert.ok(m.length > 0);
  }
  // Deterministic pick of the day
  const d = new Date(2025, 11, 5);
  assert.equal(getBirthdayMessageOfTheDay(d), messages[d.getDate() % messages.length]);
  assert.ok(getBirthdayTitle().toLowerCase().includes('bajo'));
});

test('Dec 5 shows the preferred "smells slightly older" message', () => {
  // This is the message fans get on the actual birthday — keep it pinned.
  for (const year of [2025, 2026, 2027]) {
    const msg = getBirthdayMessageOfTheDay(new Date(year, 11, 5));
    assert.ok(
      msg.includes("smells slightly older"),
      `expected Dec 5 ${year} message to be the "smells slightly older" one, got: ${msg}`
    );
    assert.ok(msg.includes('🎂'), 'and it should carry the cake emoji');
  }
});
