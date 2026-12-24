import { createPluralize } from "./createPluralize.js";
import { getSystemLocale } from "./getSystemLocale.js";

/**
 * Picks the plural form of a word that goes with a number.
 *
 * @param number - The number the word goes with.
 * @param words - Plural forms of the word, in the order its language needs.
 * @param withNumber - Add the number before the word: `"5 birds"`.
 * @param after - With `withNumber`, put the number after the word: `"birds 5"`.
 * @param locale - Language of the words, for example `"ru"` or `"pt-BR"`.
 * The language of the user's system by default.
 * @returns The word, with the number if you asked for it.
 * @throws {RangeError} If the language in `locale` is not supported.
 */
export const pluralize = createPluralize(getSystemLocale);

export default pluralize;
