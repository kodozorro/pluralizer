# Changelog

## 2.2.1

### Fixed

- A call with the settings in an object compiles when the words are one of several lists, as in `isShort ? shortWords : longWords` or `words[locale]`. TypeScript rejected it in 2.2.0 if the lists were written with `as const`.
- The same call compiles inside a generic function, where the language is a type parameter, if the words are a `string[]`. A list with a known number of words still needs `locale as string` there: the README now tells about it.

## 2.2.0

### Added

- The settings can go in an object: `pluralize(22, words, { locale: "ru", withNumber: true })`. The old way, `pluralize(22, words, true, false, "ru")`, works as before. The type of the object is exported as `PluralizeOptions`.
- TypeScript checks the number of forms. `pluralize(5, ["день", "дня"], { locale: "ru" })` no longer compiles, because Russian needs three forms. The check works for the settings in an object with `locale` written in the code. The settings given one by one are not checked, as before.
- `numberFormat` writes the number the way the language does: `1,5 дня`, `1 234 567 дней`. It uses `Intl.NumberFormat` and takes its `minimumFractionDigits`, `maximumFractionDigits` and `useGrouping`. The word goes with the number as it is written: 1.8 rounded to 2 takes the form for 2, and 1 written as 1,0 takes the form for a fraction.
- `fractionForm` is a form of its own for fractions: `1,5 рабочего дня` next to `2 рабочих дня`. This is also how Czech, Lithuanian, Polish and Slovak get their form for fractions.

### Changed

- The type declarations need TypeScript 4.1 or newer.

### Fixed

- A number below 0.000001, which JavaScript writes as `1e-7`, gets the form its last digit needs in Bosnian, Croatian, Icelandic, Latvian, Macedonian, Serbian and Sorbian.

## 2.1.0

- Works in any TypeScript or JavaScript project, not only in React Native: in browsers, in Node.js and wherever else there is `Intl`.
- `react-native-localize` is optional. In React Native, the package still asks it for the language of the phone if the app has it. Everywhere else, the language comes from `Intl`.
- Installing the package no longer brings React Native along.

## 2.0.0

### Breaking changes

- `react-native-localize` is now a peer dependency, so the app has to install it itself. Versions 2 and 3 both work. Before, the package brought its own copy of version 2, which breaks in an app that uses version 3.
- `pluralize` always returns a string. An unsupported `locale` throws a `RangeError`; before, the function returned an `Error` object.
- Files inside the package can no longer be imported directly, only the package itself.

### Fixed

- Wrong forms for whole numbers:
  - Slovenian: 1–4
  - Romanian and Maltese: 2–9
  - Arabic: 0
  - Latvian: 10, 20, 30 and other numbers that end in 0
  - Belarusian, Bosnian, Croatian, Russian, Serbian and Ukrainian: 111–114, 211–214 and so on
  - Polish: 112–114, 212–214 and so on
  - Icelandic, Latvian, Lithuanian and Macedonian: 111, 211 and so on
- Wrong forms for fractions, such as 1.1 in Russian.
- `import pluralize from "@kodozorro/pluralizer"` works. The README always showed it, but there was no default export.
- Locales with a region, such as `en-US` or `en_US`, are understood.
- Irish and Sorbian work under their real codes: `ga`, `hsb` and `dsb`. The old `gd-ie` and `sb` still work.
- An empty form, as in `["", "s"]`, is no longer taken for an error.
- Without `locale`, words that cannot be in the device language no longer turn into `undefined` or an error.

### Added

- Brazilian Portuguese (`pt-BR`) follows its own rule.
- Breton (`br`), Shuar (`jiv`) and the general code for Norwegian (`no`).
- Compiled JavaScript with type declarations instead of TypeScript sources.
