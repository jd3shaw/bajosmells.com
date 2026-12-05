/**
 * Unified seasonal edition selector for bajosmells.com.
 *
 * Resolves the active special edition ('birthday', 'christmas', 'newyear', or
 * '' for standard days) and returns all copy and emoji metadata for App.vue.
 */

import {
  parseQuery,
  hasQueryFlag,
  resolveEffectiveDate,
  isBajoBirthday,
  getBirthdayMessageOfTheDay,
  getBirthdayTitle,
} from './birthday.js';
import {
  getHolidayMode,
  getHolidayMessageOfTheDay,
  getHolidayTitle,
} from './holidays.js';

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
};

const FESTIVE_EDITIONS = {
  birthday: {
    mode: 'birthday',
    isFestive: true,
    rootClasses: ['festive-app', 'birthday-app'],
    twitchLinkText: "🎂 Visit Bajo's Smelly *Birthday* Twitch Channel 🎂",
    clickText: '🎉 Clickies (please do not light the candles, Bajo) 🎉',
    formText: 'He Also Has Worms (Today: Worm Cake Edition 🐛🎂)',
    photoHats: ['🎩', '🎂', '🐛'],
    poopVisible: true,
    confettiEmojis: ['🎉', '🎂', '🕯️', '🎈', '🐛', '🥳', '🎊', '💩'],
    getBanner: (effectiveDate) => getBirthdayMessageOfTheDay(effectiveDate),
    getTitle: () => getBirthdayTitle(),
  },
  christmas: {
    mode: 'christmas',
    isFestive: true,
    rootClasses: ['festive-app', 'christmas-app'],
    twitchLinkText: "🎄 Visit Bajo's Smelly Christmas Twitch Channel 🎅",
    clickText: '🎁 Clickies (Santa checked the smell list twice) 🎁',
    formText: 'He Also Has Worms (Christmas Edition: Tinsel & Poop 🐛💩)',
    photoHats: ['🎅', '🎄', '🐛'],
    poopVisible: true,
    confettiEmojis: ['❄️', '🎄', '🎅', '🎁', '🐛', '💩', '⛄', '🎀'],
    getBanner: (effectiveDate) => getHolidayMessageOfTheDay('christmas', effectiveDate),
    getTitle: () => getHolidayTitle('christmas'),
  },
  newyear: {
    mode: 'newyear',
    isFestive: true,
    rootClasses: ['festive-app', 'newyear-app'],
    twitchLinkText: "🎆 Visit Bajo's Smelly New Year's Twitch Channel 🥂",
    clickText: '🥂 Clickies (3… 2… 1… Happy New Smell!) 🎇',
    formText: 'He Also Has Worms (New Year Resolution: More Worms 🐛💩)',
    photoHats: ['🥳', '🎆', '🐛'],
    poopVisible: true,
    confettiEmojis: ['🎆', '🎇', '🥳', '🥂', '🐛', '💩', '✨', '🎉'],
    getBanner: (effectiveDate) => getHolidayMessageOfTheDay('newyear', effectiveDate),
    getTitle: () => getHolidayTitle('newyear'),
  },
};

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
 * }}
 */
export function resolveSiteEdition(date = new Date(), search = '') {
  const effectiveDate = resolveEffectiveDate(date, search);
  const mode = getEditionMode(date, search);
  if (!mode) {
    return {
      ...STANDARD_EDITION,
      effectiveDate,
    };
  }

  const preset = FESTIVE_EDITIONS[mode];
  return {
    mode: preset.mode,
    isFestive: preset.isFestive,
    effectiveDate,
    rootClasses: preset.rootClasses,
    twitchLinkText: preset.twitchLinkText,
    bannerText: preset.getBanner(effectiveDate),
    clickText: preset.clickText,
    formText: preset.formText,
    title: preset.getTitle(),
    photoHats: preset.photoHats,
    poopVisible: preset.poopVisible,
    confettiEmojis: preset.confettiEmojis,
  };
}
