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

/**
 * Is it Bajo's birthday?
 *
 * True when the local date is December 5th, OR when a preview query flag is
 * present so anyone can preview the birthday edition on any other day:
 *   - ?birthday=1        -> force birthday mode on
 *   - ?date=YYYY-12-05   -> preview a specific (Dec 5th) date
 *
 * @param {Date} date - the date to check (defaults to now)
 * @param {string} search - URL query string (defaults to '' so the pure
 *   date check works with no arguments)
 * @returns {boolean}
 */
export function isBajoBirthday(date = new Date(), search = '') {
  const params = parseQuery(search);

  // Explicit preview flag: ?birthday=1 (anything other than 0/false enables it)
  if (params.birthday !== undefined && !['0', 'false', ''].includes(params.birthday)) {
    return true;
  }

  // Dated preview flag: ?date=YYYY-12-05 previews the birthday edition.
  if (params.date !== undefined) {
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(params.date);
    if (match) {
      const month = Number(match[2]);
      const day = Number(match[3]);
      if (month === BIRTHDAY_MONTH + 1 && day === BIRTHDAY_DAY) {
        return true;
      }
    }
  }

  // The real deal: local date is December 5th.
  return date.getMonth() === BIRTHDAY_MONTH && date.getDate() === BIRTHDAY_DAY;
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
    // NOTE: must stay last — Dec 5 selects index 5 (see getBirthdayMessageOfTheDay).
    "🎉 It's Bajo's birthday! He smells slightly older today. 🎂",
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
 * The jokey page title used on December 5th.
 *
 * @returns {string}
 */
export function getBirthdayTitle() {
  return "🎂 Happy Birthday Bajo! (bajosmells.com — birthday edition) 🎉";
}
