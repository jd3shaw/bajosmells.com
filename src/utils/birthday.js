/**
 * Pure, testable date logic for Bajo's birthday (December 5th).
 *
 * No DOM access here — callers pass in the current date and the URL query
 * string, which keeps everything unit-testable with plain Node.
 */

// December is month index 11 (0-based, like Date#getMonth).
export const BIRTHDAY_MONTH = 11;
export const BIRTHDAY_DAY = 5;

/**
 * Parse a URL query string (with or without a leading "?") into a plain
 * object. Works in both the browser and Node (URLSearchParams is global
 * in both modern environments).
 *
 * @param {string} search - e.g. "?birthday=1&x=y" or "birthday=1"
 * @returns {Record<string, string>}
 */
export function parseQuery(search = '') {
  const normalized = String(search || '').replace(/^\?/, '');
  const params = new URLSearchParams(normalized);
  const out = {};
  for (const [key, value] of params.entries()) {
    out[key] = value;
  }
  return out;
}

const OFF_FLAG_VALUES = new Set(['0', 'false']);

/**
 * Check whether a calendar Date matches a 0-based month and day.
 *
 * @param {Date} date
 * @param {number} month - 0-based month (0 = January, 11 = December)
 * @param {number} day - 1-based day of month
 * @returns {boolean}
 */
export function isOnDate(date, month, day) {
  return date.getMonth() === month && date.getDate() === day;
}

/**
 * True when an explicit preview flag is present and truthy (e.g. ?birthday=1).
 *
 * @param {Record<string, string>} params
 * @param {string} key
 * @returns {boolean}
 */
export function hasQueryFlag(params, key) {
  if (params[key] === undefined) {
    return false;
  }
  const normalized = String(params[key]).trim().toLowerCase();
  return normalized !== '' && !OFF_FLAG_VALUES.has(normalized);
}

/**
 * True when an explicit preview flag is explicitly turned off (0 / false).
 *
 * @param {Record<string, string>} params
 * @param {string} key
 * @returns {boolean}
 */
export function isQueryFlagOff(params, key) {
  if (params[key] === undefined) {
    return false;
  }
  return OFF_FLAG_VALUES.has(String(params[key]).trim().toLowerCase());
}

/**
 * Parse a ?date=YYYY-MM-DD override into a local midday Date, or null if absent/invalid.
 *
 * @param {string | undefined} rawDate
 * @returns {Date | null}
 */
export function parseDateParam(rawDate) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(rawDate || '').trim());
  if (!match) {
    return null;
  }
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const parsed = new Date(year, month - 1, day, 12, 0, 0);
  if (
    parsed.getFullYear() !== year ||
    parsed.getMonth() !== month - 1 ||
    parsed.getDate() !== day
  ) {
    return null;
  }
  return parsed;
}

/**
 * Resolve the effective date to display: ?date=YYYY-MM-DD when valid, else `date`.
 *
 * @param {Date} date
 * @param {string} search
 * @returns {Date}
 */
export function resolveEffectiveDate(date = new Date(), search = '') {
  const params = parseQuery(search);
  return parseDateParam(params.date) || date;
}

/**
 * Is it Bajo's birthday?
 *
 * True when the effective local date is December 5th, OR when a preview query
 * flag is present so anyone can preview the birthday edition on any other day:
 *   - ?birthday=1        -> force birthday mode on
 *   - ?birthday=0        -> force birthday mode off (useful for testing on Dec 5)
 *   - ?date=YYYY-12-05   -> preview a specific (Dec 5th) date
 *
 * @param {Date} date - the date to check (defaults to now)
 * @param {string} search - URL query string (defaults to '' so the pure
 *   date check works with no arguments)
 * @returns {boolean}
 */
export function isBajoBirthday(date = new Date(), search = '') {
  const params = parseQuery(search);

  if (hasQueryFlag(params, 'birthday')) {
    return true;
  }
  if (isQueryFlagOff(params, 'birthday')) {
    return false;
  }

  const effectiveDate = parseDateParam(params.date) || date;
  return isOnDate(effectiveDate, BIRTHDAY_MONTH, BIRTHDAY_DAY);
}

/**
 * Pick one item uniformly at random using the provided RNG (defaults to Math.random).
 *
 * @template T
 * @param {T[]} items
 * @param {() => number} [rng]
 * @returns {T}
 */
export function pickRandom(items, rng = Math.random) {
  const index = Math.min(items.length - 1, Math.max(0, Math.floor(rng() * items.length)));
  return items[index];
}

/**
 * Jokey affectionate birthday messages about Bajo. Kept as pure data so the
 * UI can pick one (or all) and tests can assert on them.
 *
 * @returns {string[]}
 */
export function getBirthdayMessages() {
  return [
    '🕯️ Warning: excessive birthday candle hazards in the vicinity of Bajo.',
    '🐛 The worm cake is worm-free for one single day. Enjoy it while it lasts.',
    '🎈 Happy birthday, Bajo — officially aging like fine (slightly smelly) cheese.',
    '🥳 Bajo has leveled up! Smell levels may increase temporarily.',
    '💩 Even the worms are impressed: today the poop emojis come out to party.',
    // NOTE: must stay at index 5 — Dec 5 selects index 5 (5 % length = 5) in getBirthdayMessageOfTheDay.
    "🎉 It's Bajo's birthday! He smells slightly older today. 🎂",
    '🍰 Bajo tried blowing out the candles — now the cake smells slightly older too.',
    '🪱 Today is legally National Bajo Smells Day. Do not question the worms.',
    "🎁 Unwrapping Bajo's birthday present… plot twist, it is just more worms.",
  ];
}

/**
 * Pick a deterministic jokey message for a given date (rotates daily,
 * stable for tests).
 *
 * @param {Date} date
 * @returns {string}
 */
export function getBirthdayMessageOfTheDay(date = new Date()) {
  const messages = getBirthdayMessages();
  const index = date.getDate() % messages.length;
  return messages[index];
}

/**
 * Pick a random jokey birthday message (fresh on every page refresh).
 *
 * @param {() => number} [rng]
 * @returns {string}
 */
export function getRandomBirthdayMessage(rng = Math.random) {
  return pickRandom(getBirthdayMessages(), rng);
}

/**
 * The jokey page title used on December 5th.
 *
 * @returns {string}
 */
export function getBirthdayTitle() {
  return "🎂 Happy Birthday Bajo! (bajosmells.com — birthday edition) 🎉";
}
