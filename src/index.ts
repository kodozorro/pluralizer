import { createPluralize } from "./createPluralize.js";
import { getSystemLocale } from "./getSystemLocale.js";

export type { PluralizeOptions } from "./createPluralize.js";

/**
 * Picks the plural form of a word that goes with a number.
 *
 * The settings come as an object or one by one:
 * `pluralize(5, words, { locale: "ru", withNumber: true })` and
 * `pluralize(5, words, true, false, "ru")` both return `"5 синиц"`.
 */
export const pluralize = createPluralize(getSystemLocale);

export default pluralize;
