import { formatNumber, readNumber } from "./formatNumber.js";
import type { NumberFormat } from "./formatNumber.js";
import { findRule, oneOrOther, supportedLanguages } from "./rules.js";
import type { FormCounts } from "./rules.js";

/** Settings of `pluralize`. None of them is required. */
export interface PluralizeOptions<Locale extends string = string> {
  /**
   * Language of the words, for example `"ru"` or `"pt-BR"`.
   * The language of the user's system by default.
   */
  locale?: Locale | undefined;
  /** Add the number before the word: `"5 birds"`. `false` by default. */
  withNumber?: boolean | undefined;
  /**
   * With `withNumber`, put the number after the word: `"birds 5"`.
   * `false` by default.
   */
  after?: boolean | undefined;
  /**
   * Write the number the way the language does: `"1,5"` in Russian. An object
   * also sets how to round and group it. `false` by default: `"1.5"`.
   *
   * The word goes with the number as it is written: 1.8 rounded to 2 takes
   * the form for 2, and 1 written as 1.0 takes the form for a fraction.
   */
  numberFormat?: NumberFormat | undefined;
  /**
   * The form for a number written with a fraction: `"1,5 рабочего дня"`.
   * By default, the rules of the language pick one of `words` for it.
   */
  fractionForm?: string | undefined;
}

/** `ru_RU` means the same as `ru-RU`. */
type WithHyphens<Tag extends string> = Tag extends `${infer Start}_${infer End}`
  ? `${Start}-${WithHyphens<End>}`
  : Tag;

/**
 * How many forms a word has in the language of a locale. It is `number` if
 * the locale is not known until the code runs.
 */
type FormCount<Locale extends string> = string extends Locale
  ? number
  : WithHyphens<Lowercase<Locale>> extends infer Tag
    ? Tag extends keyof FormCounts
      ? FormCounts[Tag]
      : Tag extends `${infer Language}-${string}`
        ? Language extends keyof FormCounts
          ? FormCounts[Language]
          : number
        : number
    : never;

/** A list of `Count` words. */
type Forms<
  Count extends number,
  Words extends readonly string[] = readonly [],
> = Words["length"] extends Count
  ? Words
  : Forms<Count, readonly [...Words, string]>;

/**
 * The words as they are if the language can have that many forms. If it
 * cannot, a list of as many words as the language needs, so that TypeScript
 * reports the difference.
 */
type FittingWords<Words extends readonly string[], Count extends number> = [
  Count,
] extends [never]
  ? Words
  : number extends Count
    ? Words
    : [Extract<Count, Words["length"]>] extends [never]
      ? Forms<Count>
      : Words;

export interface Pluralize {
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
  (
    number: number,
    words: readonly string[],
    withNumber?: boolean,
    after?: boolean,
    locale?: string,
  ): string;

  // This one goes last: when no signature fits a call, TypeScript explains
  // why the last one does not, and here it can name the number of forms.
  /**
   * Picks the plural form of a word that goes with a number.
   *
   * @param number - The number the word goes with.
   * @param words - Plural forms of the word, in the order its language needs.
   * @param options - Language of the words, and whether and how to write the
   * number.
   * @returns The word, with the number if you asked for it.
   * @throws {RangeError} If the language in `locale` is not supported.
   */
  <Words extends readonly string[], Locale extends string = string>(
    number: number,
    // The empty list is here for TypeScript to count the words in `[...]`
    words: FittingWords<Words, FormCount<Locale>> | readonly [],
    options?: PluralizeOptions<Locale>,
  ): string;
}

/** Makes `pluralize` for a platform with its own way to tell the user's locale. */
export const createPluralize = (getUserLocale: () => string): Pluralize => {
  const pluralize = (
    number: number,
    words: readonly string[],
    { locale, withNumber, after, numberFormat, fractionForm }: PluralizeOptions,
  ): string => {
    const tag = locale || getUserLocale();
    const found = findRule(tag);

    if (locale && !found) {
      throw new RangeError(
        `Unsupported locale "${locale}". Supported languages: ${supportedLanguages.join(", ")}.`,
      );
    }

    // An app is not always translated into the language of the user. If the
    // words do not fit that language, they are in some other one.
    const rule =
      found && (locale || found.forms === words.length) ? found : oneOrOther;

    const { n, fraction } = readNumber(number, numberFormat);
    const word =
      fraction && typeof fractionForm === "string"
        ? fractionForm
        : (words[rule.select(n, fraction)] ?? words[words.length - 1] ?? "");

    if (!withNumber) return word;

    const text = numberFormat
      ? formatNumber(number, tag, numberFormat)
      : String(number);
    return after ? `${word} ${text}` : `${text} ${word}`;
  };

  // The third argument is either all the settings or the first of them
  return (
    number: number,
    words: readonly string[],
    withNumber?: boolean | PluralizeOptions,
    after?: boolean,
    locale?: string,
  ): string =>
    pluralize(
      number,
      words,
      withNumber && typeof withNumber === "object"
        ? withNumber
        : { withNumber, after, locale },
    );
};
