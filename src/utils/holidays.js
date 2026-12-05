/**
 * Pure, testable holiday date logic for the Christmas / New Year's edition
 * of bajosmells.com. Mirrors the design of utils/birthday.js: no DOM access
 * here — callers pass in the current date and the URL query string, which
 * keeps everything unit-testable with plain Node.
 *
 * Triggers every year:
 *   - Christmas mode: December 24 (Eve) and December 25 (Day)
 *   - New Year's mode: December 31 (Eve) and January 1 (Day)
 *
 * Preview flags (work on any day of the year):
 *   - ?christmas=1            -> force Christmas mode on
 *   - ?newyear=1              -> force New Year's mode on
 *   - ?date=YYYY-12-25        -> preview Christmas via the date flag
 *   - ?date=YYYY-01-01        -> preview New Year's via the date flag
 */

import {
  parseQuery,
  isOnDate,
  hasQueryFlag,
  isQueryFlagOff,
  parseDateParam,
  pickRandom,
} from './birthday.js';

// December is month index 11 (0-based, like Date#getMonth).
export const CHRISTMAS_MONTH = 11;
export const CHRISTMAS_EVE_DAY = 24;
export const CHRISTMAS_DAY = 25;
export const NEW_YEAR_EVE_MONTH = 11;
export const NEW_YEAR_EVE_DAY = 31;
export const NEW_YEAR_MONTH = 0; // January
export const NEW_YEAR_DAY = 1;

/**
 * Is it Christmas (Eve or Day)?
 *
 * @param {Date} date - the date to check (defaults to now)
 * @param {string} search - URL query string (defaults to '')
 * @returns {boolean}
 */
export function isChristmas(date = new Date(), search = '') {
  const params = parseQuery(search);
  if (hasQueryFlag(params, 'christmas')) {
    return true;
  }
  if (isQueryFlagOff(params, 'christmas')) {
    return false;
  }
  const effectiveDate = parseDateParam(params.date) || date;
  return (
    isOnDate(effectiveDate, CHRISTMAS_MONTH, CHRISTMAS_EVE_DAY) ||
    isOnDate(effectiveDate, CHRISTMAS_MONTH, CHRISTMAS_DAY)
  );
}

/**
 * Is it New Year's (Eve or Day)?
 *
 * @param {Date} date - the date to check (defaults to now)
 * @param {string} search - URL query string (defaults to '')
 * @returns {boolean}
 */
export function isNewYear(date = new Date(), search = '') {
  const params = parseQuery(search);
  if (hasQueryFlag(params, 'newyear')) {
    return true;
  }
  if (isQueryFlagOff(params, 'newyear')) {
    return false;
  }
  const effectiveDate = parseDateParam(params.date) || date;
  return (
    isOnDate(effectiveDate, NEW_YEAR_EVE_MONTH, NEW_YEAR_EVE_DAY) ||
    isOnDate(effectiveDate, NEW_YEAR_MONTH, NEW_YEAR_DAY)
  );
}

/**
 * Which holiday mode (if any) is active?
 *
 * @param {Date} date
 * @param {string} search
 * @returns {'' | 'christmas' | 'newyear'}
 */
export function getHolidayMode(date = new Date(), search = '') {
  if (isChristmas(date, search)) {
    return 'christmas';
  }
  if (isNewYear(date, search)) {
    return 'newyear';
  }
  return '';
}

/**
 * Jokey affectionate holiday messages for Bajo. Worms and poop emojis are
 * mandatory per house policy. 🐛💩
 *
 * @param {'christmas' | 'newyear'} mode
 * @returns {string[]}
 */
export function getHolidayMessages(mode) {
  const christmas = [
    '🎄 Merry Christmas from the Worm Kingdom! Santa asked for worms — we delivered. 🐛💩',
    '⛄ The worms got holiday jumpers and the poop emojis got tinsel. 🐛💩🎀',
    '🦌 Rudolph the Red-Nosed Reindeer smells something… is that Bajo? 🐛💩',
    '🎅 Dear Santa, Bajo insists he wants worms and poop emojis under the tree. 🐛💩',
    '🧦 Check your stocking: the festive worms left a very smelly surprise inside. 🐛💩',
    '🍪 Left cookies for Santa, got worm-approved poop emojis in return. Merry Christmas, Bajo! 🐛💩',
  ];
  const newyear = [
    '🎆 Happy New Year! Resolution: more worms, more poop emojis, same smelly Bajo. 🐛💩',
    '🥳 The worms have counted down to the New Year — and so has the poop emoji committee. 🐛💩🎉',
    '🎇 New year, same smell. The worms wish you 364 more days of Bajo-smells. 🐛💩',
    '🥂 Midnight toast from Bajo: may your new year be blessed with worms and poop emojis. 🐛💩',
    '🎊 Out with the old year, in with fresh worms and freshly polished poop emojis. 🐛💩',
    '⏰ 3… 2… 1… Happy New Year! The poop emojis are already partying with the worms. 🐛💩',
  ];
  return mode === 'newyear' ? newyear : christmas;
}

/**
 * Deterministic jokey message pick for a given mode/date (stable for tests).
 *
 * @param {'christmas' | 'newyear'} mode
 * @param {Date} date
 * @returns {string}
 */
export function getHolidayMessageOfTheDay(mode, date = new Date()) {
  const messages = getHolidayMessages(mode);
  return messages[date.getDate() % messages.length];
}

/**
 * Pick a random jokey holiday message (fresh on every page refresh).
 *
 * @param {'christmas' | 'newyear'} mode
 * @param {() => number} [rng]
 * @returns {string}
 */
export function getRandomHolidayMessage(mode, rng = Math.random) {
  return pickRandom(getHolidayMessages(mode), rng);
}

/**
 * The jokey page title used during the holiday edition.
 *
 * @param {'christmas' | 'newyear'} mode
 * @returns {string}
 */
export function getHolidayTitle(mode) {
  return mode === 'newyear'
    ? "🎆 Happy New Year from Bajo's Smelly Worms! (bajosmells.com — holiday edition) 🐛💩"
    : "🎄 Merry Christmas from Bajo's Smelly Worms! (bajosmells.com — holiday edition) 🐛💩";
}
