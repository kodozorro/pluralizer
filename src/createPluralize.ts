import {
  findRule,
  oneOrOther,
  supportedLanguages,
  type PluralRule,
} from "./rules.js";

/** Makes `pluralize` for a platform with its own way to tell the user's locale. */
export const createPluralize = (getUserLocale: () => string) => {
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

    // An app is not always translated into the language of the user. If the
    // words do not fit that language, they are in some other one.
    const rule = findRule(getUserLocale());
    return rule?.forms === formCount ? rule : oneOrOther;
  };

  return (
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
};
