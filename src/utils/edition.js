/**
 * Unified seasonal edition selector for bajosmells.com.
 *
 * Resolves the active special edition ('birthday', 'christmas', 'newyear', or
 * '' for standard days) and randomizes the banner message and emoji placements
 * on each page refresh.
 */

import {
  parseQuery,
  hasQueryFlag,
  resolveEffectiveDate,
  isBajoBirthday,
  pickRandom,
  getRandomBirthdayMessage,
  getBirthdayTitle,
} from './birthday.js';
import {
  getHolidayMode,
  getRandomHolidayMessage,
  getHolidayTitle,
} from './holidays.js';

const COLUMN_COUNT = 3;
const CONFETTI_COUNT = 28;

const STANDARD_EDITION = {
  mode: '',
  isFestive: false,
  rootClasses: [],
  twitchLinkText: "Visit Bajo's Smelly Twitch Channel",
  bannerText: '',
  clickText: 'Clickies',
  formText: 'He Also Has Worms',
  title: '',
  photoHats: [],
  poopVisible: false,
  confettiEmojis: [],
  columnStickers: [[], [], []],
  confettiPieces: [],
};

const FESTIVE_EDITIONS = {
  birthday: {
    mode: 'birthday',
    isFestive: true,
    rootClasses: ['festive-app', 'birthday-app'],
    twitchLinkText: "🎂 Visit Bajo's Smelly *Birthday* Twitch Channel 🎂",
    clickText: '🎉 Clickies (please do not light the candles, Bajo) 🎉',
    formText: 'He Also Has Worms (Today: Worm Cake Edition 🐛🎂)',
    topEmojis: ['🎩', '🎂', '🎈', '🥳', '🐛', '🕯️', '🎉', '🎁'],
    bottomEmojis: ['💩', '💩', '💩', '🐛'],
    confettiEmojis: ['🎉', '🎂', '🕯️', '🎈', '🐛', '🥳', '🎊', '💩'],
    getBanner: (rng) => getRandomBirthdayMessage(rng),
    getTitle: () => getBirthdayTitle(),
  },
  christmas: {
    mode: 'christmas',
    isFestive: true,
    rootClasses: ['festive-app', 'christmas-app'],
    twitchLinkText: "🎄 Visit Bajo's Smelly Christmas Twitch Channel 🎅",
    clickText: '🎁 Clickies (Santa checked the smell list twice) 🎁',
    formText: 'He Also Has Worms (Christmas Edition: Tinsel & Poop 🐛💩)',
    topEmojis: ['🎅', '🎄', '⛄', '🎁', '🐛', '❄️', '🦌', '🎀'],
    bottomEmojis: ['💩', '💩', '💩', '🐛'],
    confettiEmojis: ['❄️', '🎄', '🎅', '🎁', '🐛', '💩', '⛄', '🎀'],
    getBanner: (rng) => getRandomHolidayMessage('christmas', rng),
    getTitle: () => getHolidayTitle('christmas'),
  },
  newyear: {
    mode: 'newyear',
    isFestive: true,
    rootClasses: ['festive-app', 'newyear-app'],
    twitchLinkText: "🎆 Visit Bajo's Smelly New Year's Twitch Channel 🥂",
    clickText: '🥂 Clickies (3… 2… 1… Happy New Smell!) 🎇',
    formText: 'He Also Has Worms (New Year Resolution: More Worms 🐛💩)',
    topEmojis: ['🥳', '🎆', '🎇', '🥂', '🐛', '✨', '🎊', '🎉'],
    bottomEmojis: ['💩', '💩', '💩', '🐛'],
    confettiEmojis: ['🎆', '🎇', '🥳', '🥂', '🐛', '💩', '✨', '🎉'],
    getBanner: (rng) => getRandomHolidayMessage('newyear', rng),
    getTitle: () => getHolidayTitle('newyear'),
  },
};

function randomRange(min, max, rng) {
  return min + rng() * (max - min);
}

function randomInt(min, max, rng) {
  return Math.floor(randomRange(min, max + 1, rng));
}

/**
 * Generate randomized emoji sticker placements per background column so every
 * refresh places decorations in fresh spots clear of the top/bottom link bars
 * and center Clickies badge.
 *
 * @param {string[]} topEmojis
 * @param {string[]} bottomEmojis
 * @param {number} [columns]
 * @param {() => number} [rng]
 * @returns {Array<Array<{ id: string, emoji: string, slot: 'top' | 'bottom' | 'side', style: Record<string, string> }>>}
 */
export function buildColumnStickers(topEmojis, bottomEmojis, columns = COLUMN_COUNT, rng = Math.random) {
  const result = [];
  for (let col = 0; col < columns; col += 1) {
    const stickers = [
      {
        id: `${col}-top`,
        emoji: pickRandom(topEmojis, rng),
        slot: 'top',
        style: {
          '--sticker-top': `${randomInt(20, 38, rng)}%`,
          '--sticker-left': `${randomInt(18, 78, rng)}%`,
          '--sticker-size': `${randomInt(36, 54, rng)}px`,
          animationDelay: `${randomRange(0, 1.4, rng).toFixed(2)}s`,
        },
      },
      {
        id: `${col}-bottom`,
        emoji: col === 1 ? '💩' : pickRandom(bottomEmojis, rng),
        slot: 'bottom',
        style: {
          '--sticker-bottom': `${randomInt(14, 34, rng)}%`,
          '--sticker-left': `${randomInt(16, 80, rng)}%`,
          '--sticker-size': `${randomInt(34, 48, rng)}px`,
          animationDelay: `${randomRange(0, 1.4, rng).toFixed(2)}s`,
        },
      },
    ];

    // Keep the middle column clear around center (45%, 50%) where Clickies lives.
    const sideLeft = col === 1
      ? (rng() < 0.5 ? randomInt(12, 26, rng) : randomInt(72, 86, rng))
      : randomInt(16, 82, rng);

    stickers.push({
      id: `${col}-side`,
      emoji: pickRandom([...topEmojis, ...bottomEmojis], rng),
      slot: 'side',
      style: {
        '--sticker-top': `${randomInt(40, 62, rng)}%`,
        '--sticker-left': `${sideLeft}%`,
        '--sticker-size': `${randomInt(28, 42, rng)}px`,
        animationDelay: `${randomRange(0, 1.6, rng).toFixed(2)}s`,
      },
    });

    result.push(stickers);
  }
  return result;
}

/**
 * Generate randomized falling confetti / snow pieces for the overlay layer.
 *
 * @param {string[]} emojis
 * @param {() => number} [rng]
 * @returns {Array<{ id: number, emoji: string, style: Record<string, string> }>}
 */
export function buildConfettiPieces(emojis, rng = Math.random) {
  const pieces = [];
  for (let i = 0; i < CONFETTI_COUNT; i += 1) {
    pieces.push({
      id: i,
      emoji: pickRandom(emojis, rng),
      style: {
        left: `${randomRange(2, 96, rng).toFixed(1)}%`,
        fontSize: `${randomInt(20, 36, rng)}px`,
        animationDelay: `${randomRange(0, 5.5, rng).toFixed(2)}s`,
        animationDuration: `${randomRange(3.6, 8.2, rng).toFixed(2)}s`,
      },
    });
  }
  return pieces;
}

/**
 * Determine which edition mode is active for a given date and query string.
 * Explicit preview flags (?birthday=1, ?christmas=1, ?newyear=1) win over
 * the calendar date so any edition can be previewed on any day (even Dec 5).
 *
 * @param {Date} date
 * @param {string} search
 * @returns {'' | 'birthday' | 'christmas' | 'newyear'}
 */
export function getEditionMode(date = new Date(), search = '') {
  const params = parseQuery(search);

  if (hasQueryFlag(params, 'birthday')) {
    return 'birthday';
  }
  if (hasQueryFlag(params, 'christmas')) {
    return 'christmas';
  }
  if (hasQueryFlag(params, 'newyear')) {
    return 'newyear';
  }

  const effectiveDate = resolveEffectiveDate(date, search);
  if (isBajoBirthday(effectiveDate, search)) {
    return 'birthday';
  }

  return getHolidayMode(effectiveDate, search);
}

/**
 * Return the resolved edition configuration for App.vue and tests.
 *
 * @param {Date} date
 * @param {string} search
 * @param {() => number} [rng]
 * @returns {{
 *   mode: '' | 'birthday' | 'christmas' | 'newyear',
 *   isFestive: boolean,
 *   effectiveDate: Date,
 *   rootClasses: string[],
 *   twitchLinkText: string,
 *   bannerText: string,
 *   clickText: string,
 *   formText: string,
 *   title: string,
 *   photoHats: string[],
 *   poopVisible: boolean,
 *   confettiEmojis: string[],
 *   columnStickers: Array<Array<{ id: string, emoji: string, slot: string, style: Record<string, string> }>>,
 *   confettiPieces: Array<{ id: number, emoji: string, style: Record<string, string> }>,
 * }}
 */
export function resolveSiteEdition(date = new Date(), search = '', rng = Math.random) {
  const effectiveDate = resolveEffectiveDate(date, search);
  const mode = getEditionMode(date, search);
  if (!mode) {
    return {
      ...STANDARD_EDITION,
      effectiveDate,
    };
  }

  const preset = FESTIVE_EDITIONS[mode];
  const bannerText = preset.getBanner(rng);
  const columnStickers = buildColumnStickers(preset.topEmojis, preset.bottomEmojis, COLUMN_COUNT, rng);
  const photoHats = columnStickers.map((stickers) => stickers[0].emoji);

  return {
    mode: preset.mode,
    isFestive: preset.isFestive,
    effectiveDate,
    rootClasses: preset.rootClasses,
    twitchLinkText: preset.twitchLinkText,
    bannerText,
    clickText: preset.clickText,
    formText: preset.formText,
    title: preset.getTitle(),
    photoHats,
    poopVisible: true,
    confettiEmojis: preset.confettiEmojis,
    columnStickers,
    confettiPieces: buildConfettiPieces(preset.confettiEmojis, rng),
  };
}
