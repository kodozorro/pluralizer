/** How a group of languages picks the plural form of a word. */
export interface PluralRule {
  /** Codes of the languages that follow the rule, in lower case. */
  readonly languages: readonly string[];
  /** How many plural forms a word has in these languages. */
  readonly forms: number;
  /**
   * Returns the index of the form for a number that is not negative.
   * `fraction` holds the digits written after its decimal point, zeros at the
   * end included: "50" for 1.50, nothing for a whole number.
   */
  readonly select: (n: number, fraction: string) => number;
}

/** Is it a whole number from `min` to `max`? */
const isBetween = (n: number, min: number, max: number): boolean =>
  Number.isInteger(n) && n >= min && n <= max;

/** 1, 21, 101, but not 11 or 111. */
const endsInOne = (n: number): boolean => n % 10 === 1 && n % 100 !== 11;

/** 2, 3, 4, 22, 102, but not 12-14 or 112-114. */
const endsInTwoToFour = (n: number): boolean =>
  isBetween(n % 10, 2, 4) && !isBetween(n % 100, 12, 14);

/** 1, 101 / 2, 102 / 3, 4, 103, 104 / everything else. */
const byLastTwoDigits = (n: number): number => {
  const rest = n % 100;
  return rest === 1 ? 0 : rest === 2 ? 1 : isBetween(rest, 3, 4) ? 2 : 3;
};

/** Is the number written without a fraction? 1.0 is not, nor is infinity. */
const isWhole = (n: number, fraction: string): boolean =>
  !fraction && Number.isInteger(n);

/** Some languages look at the digits after the point: 1.21 goes like 21. */
const getEnding = (n: number, fraction: string): number =>
  fraction ? Number(fraction.slice(-2)) : n;

/** One form for 1, another for everything else. */
export const oneOrOther = {
  // Danish, Dutch, English, Faroese, German, Norwegian (Bokmål, Nynorsk),
  // Swedish, Estonian, Finnish, Hungarian, Basque, Greek, Hebrew, Italian,
  // Portuguese, Spanish, Catalan, Vietnamese
  // prettier-ignore
  languages: [
    "da", "nl", "en", "fo", "de", "nb", "nn", "no", "sv", "et",
    "fi", "hu", "eu", "el", "he", "it", "pt", "es", "ca", "vi",
  ],
  forms: 2,
  select: (n, fraction) => (n === 1 && !fraction ? 0 : 1),
} as const satisfies PluralRule;

// Whole numbers follow the rules Mozilla used to translate Firefox:
// https://github.com/mozilla/gecko-dev/blob/esr102/intl/locale/PluralForm.jsm
// Those rules leave fractions out, here they are modelled on Unicode CLDR.
// In about half of the languages a number written with a fraction is never
// whole, even 1.0: their rules look at `fraction`. In the rest 1.0 goes like 1.
const rules = [
  oneOrOther,
  {
    // Chinese, Japanese, Korean, Persian, Turkish, Thai, Lao
    languages: ["zh", "ja", "ko", "fa", "tr", "th", "lo"],
    forms: 1,
    select: () => 0,
  },
  {
    // French, Brazilian Portuguese
    languages: ["fr", "pt-br"],
    forms: 2,
    select: (n) => (n < 2 ? 0 : 1),
  },
  {
    // Latvian
    languages: ["lv"],
    forms: 3,
    select: (n, fraction) => {
      if (n % 10 === 0) return 0;
      return endsInOne(n) || endsInOne(getEnding(n, fraction)) ? 1 : 2;
    },
  },
  {
    // Scottish Gaelic
    languages: ["gd"],
    forms: 4,
    select: (n) => {
      if (n === 1 || n === 11) return 0;
      if (n === 2 || n === 12) return 1;
      return isBetween(n, 3, 19) ? 2 : 3;
    },
  },
  {
    // Romanian
    languages: ["ro"],
    forms: 3,
    select: (n, fraction) => {
      if (n === 1 && !fraction) return 0;
      if (!isWhole(n, fraction)) return 1;
      return n === 0 || isBetween(n % 100, 1, 19) ? 1 : 2;
    },
  },
  {
    // Lithuanian
    languages: ["lt"],
    forms: 3,
    select: (n) => {
      if (endsInOne(n)) return 0;
      return n % 10 === 0 || isBetween(n % 100, 11, 19) ? 1 : 2;
    },
  },
  {
    // Belarusian, Russian, Ukrainian
    languages: ["be", "ru", "uk"],
    forms: 3,
    select: (n, fraction) => {
      if (!isWhole(n, fraction)) return 1;
      return endsInOne(n) ? 0 : endsInTwoToFour(n) ? 1 : 2;
    },
  },
  {
    // Slovak, Czech
    languages: ["sk", "cs"],
    forms: 3,
    select: (n, fraction) => {
      if (fraction) return 2;
      return n === 1 ? 0 : isBetween(n, 2, 4) ? 1 : 2;
    },
  },
  {
    // Polish
    languages: ["pl"],
    forms: 3,
    select: (n, fraction) => {
      if (fraction) return 2;
      return n === 1 ? 0 : endsInTwoToFour(n) ? 1 : 2;
    },
  },
  {
    // Slovenian
    languages: ["sl"],
    forms: 4,
    select: (n, fraction) => (isWhole(n, fraction) ? byLastTwoDigits(n) : 2),
  },
  {
    // Upper Sorbian, Lower Sorbian; `sb` is the code from version 1
    languages: ["hsb", "dsb", "sb"],
    forms: 4,
    select: (n, fraction) => byLastTwoDigits(getEnding(n, fraction)),
  },
  {
    // Irish; `gd-ie` is the code from version 1
    languages: ["ga", "gd-ie"],
    forms: 5,
    select: (n) => {
      if (n === 1) return 0;
      if (n === 2) return 1;
      if (isBetween(n, 3, 6)) return 2;
      return isBetween(n, 7, 10) ? 3 : 4;
    },
  },
  {
    // Arabic
    languages: ["ar"],
    forms: 6,
    select: (n) => {
      if (n === 0) return 5;
      if (n === 1) return 0;
      if (n === 2) return 1;
      if (isBetween(n % 100, 3, 10)) return 2;
      return isBetween(n % 100, 11, 99) ? 3 : 4;
    },
  },
  {
    // Maltese
    languages: ["mt"],
    forms: 4,
    select: (n) => {
      if (n === 1) return 0;
      if (n === 0 || isBetween(n % 100, 1, 10)) return 1;
      return isBetween(n % 100, 11, 19) ? 2 : 3;
    },
  },
  {
    // Icelandic, Macedonian
    languages: ["is", "mk"],
    forms: 2,
    select: (n, fraction) => (endsInOne(getEnding(n, fraction)) ? 0 : 1),
  },
  {
    // Breton
    languages: ["br"],
    forms: 5,
    select: (n) => {
      const lastDigit = n % 10;
      const isException = [1, 7, 9].includes(Math.floor((n % 100) / 10));
      if (!isException && lastDigit === 1) return 0;
      if (!isException && lastDigit === 2) return 1;
      if (!isException && [3, 4, 9].includes(lastDigit)) return 2;
      return n !== 0 && n % 1_000_000 === 0 ? 3 : 4;
    },
  },
  {
    // Shuar
    languages: ["jiv"],
    forms: 2,
    select: (n) => (n === 0 ? 0 : 1),
  },
  {
    // Welsh
    languages: ["cy"],
    forms: 6,
    select: (n) => {
      const index = [0, 1, 2, 3, 6].indexOf(n);
      return index === -1 ? 5 : index;
    },
  },
  {
    // Bosnian, Croatian, Serbian
    languages: ["bs", "hr", "sr"],
    forms: 3,
    select: (n, fraction) => {
      const ending = getEnding(n, fraction);
      return endsInOne(ending) ? 0 : endsInTwoToFour(ending) ? 1 : 2;
    },
  },
] as const satisfies readonly PluralRule[];

/** How many forms a word has in each language: 2 for `en`, 3 for `ru`. */
export type FormCounts = {
  [Rule in (typeof rules)[number] as Rule["languages"][number]]: Rule["forms"];
};

const ruleByLanguage = new Map<string, PluralRule>(
  rules.flatMap((rule: PluralRule) =>
    rule.languages.map((language) => [language, rule] as const),
  ),
);

export const supportedLanguages: readonly string[] = [...ruleByLanguage.keys()];

/** Finds the rule for a locale: looks for `pt-BR` first, then for `pt`. */
export const findRule = (locale: string): PluralRule | undefined => {
  const tag = locale.toLowerCase().replace(/_/g, "-");
  return ruleByLanguage.get(tag) ?? ruleByLanguage.get(tag.replace(/-.*/, ""));
};
