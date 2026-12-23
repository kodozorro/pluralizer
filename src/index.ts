import { getDeviceLocale } from "./getDeviceLocale.js";
import {
  findRule,
  oneOrOther,
  supportedLanguages,
  type PluralRule,
} from "./rules.js";

const getRule = (formCount: number, locale?: string): PluralRule => {
  if (locale) {
    const rule = findRule(locale);
    if (!rule) {
      throw new RangeError(
        `Unsupported locale "${locale}". Supported languages: ${supportedLanguages.join(", ")}.`,
      );
    }
    return rule;
  }

  // An app is not always translated into the language of the device. If the
  // words do not fit that language, they are in some other one.
  const rule = findRule(getDeviceLocale());
  return rule?.forms === formCount ? rule : oneOrOther;
};

/**
 * Picks the plural form of a word that goes with a number.
 *
 * @param number - The number the word goes with.
 * @param words - Plural forms of the word, in the order its language needs.
 * @param withNumber - Add the number before the word: `"5 birds"`.
 * @param after - With `withNumber`, put the number after the word: `"birds 5"`.
 * @param locale - Language of the words, for example `"ru"` or `"pt-BR"`.
 * The language of the device by default.
 * @returns The word, with the number if you asked for it.
 * @throws {RangeError} If the language in `locale` is not supported.
 */
export const pluralize = (
  number: number,
  words: readonly string[],
  withNumber?: boolean,
  after?: boolean,
  locale?: string,
): string => {
  const index = getRule(words.length, locale).select(Math.abs(number));
  const word = words[index] ?? words[words.length - 1] ?? "";

  if (!withNumber) return word;
  return after ? `${word} ${number}` : `${number} ${word}`;
};

export default pluralize;
