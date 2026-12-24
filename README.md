# @kodozorro/pluralizer

[![npm](https://img.shields.io/npm/v/@kodozorro/pluralizer)](https://www.npmjs.com/package/@kodozorro/pluralizer)
[![CI](https://github.com/kodozorro/pluralizer/actions/workflows/ci.yml/badge.svg)](https://github.com/kodozorro/pluralizer/actions/workflows/ci.yml)

Picks the form of a word that goes with a number: 1 bird, 5 birds; 1 синица, 3 синицы, 5 синиц. Knows the rules of [50 languages](#order-of-the-forms). Works in browsers, Node.js and React Native. Written in TypeScript, has no dependencies.

It **doesn't generate anything**: you pass all the forms of a word, and it picks the right one.

## Install

```bash
npm install @kodozorro/pluralizer
```

Upgrading from version 1? See the [changelog](https://github.com/kodozorro/pluralizer/blob/main/CHANGELOG.md).

## Usage

```ts
import pluralize from "@kodozorro/pluralizer";

pluralize(1, ["bird", "birds"], { locale: "en", withNumber: true }); // "1 bird"
pluralize(5, ["bird", "birds"], { locale: "en", withNumber: true }); // "5 birds"

const words = ["синица", "синицы", "синиц"];

pluralize(1, words, { locale: "ru", withNumber: true }); // "1 синица"
pluralize(3, words, { locale: "ru", withNumber: true }); // "3 синицы"
pluralize(5, words, { locale: "ru", withNumber: true }); // "5 синиц"
pluralize(5, words, { locale: "ru" }); // "синиц"
```

CommonJS works too: `const { pluralize } = require("@kodozorro/pluralizer")`.

Only the first two arguments are required. The settings go in an object or one by one:

```ts
pluralize(number, words, options);
pluralize(number, words, withNumber, after, locale);

pluralize(22, words, { locale: "ru", withNumber: true }); // "22 синицы"
pluralize(22, words, true, false, "ru"); // "22 синицы"
```

| Argument  | Type       | Meaning                                                                       |
| --------- | ---------- | ----------------------------------------------------------------------------- |
| `number`  | `number`   | The number the word goes with                                                 |
| `words`   | `string[]` | All forms of the word, in the [order its language needs](#order-of-the-forms) |
| `options` | `object`   | The settings from the next table                                              |

| Setting        | Type                  | Default                       | Meaning                                                              |
| -------------- | --------------------- | ----------------------------- | -------------------------------------------------------------------- |
| `locale`       | `string`              | Language of the user's system | Language of the words: `ru`, `pt-BR`                                 |
| `withNumber`   | `boolean`             | `false`                       | Add the number before the word: `5 birds`                            |
| `after`        | `boolean`             | `false`                       | Together with `withNumber`, put the number after the word: `birds 5` |
| `numberFormat` | `boolean` or `object` | `false`                       | Write the number [the way the language does](#numbers): `1,5`        |
| `fractionForm` | `string`              | None                          | [The form for a fraction](#fractions): `1,5 рабочего дня`            |

`withNumber`, `after` and `locale` can also follow the words one by one, in this order. `numberFormat` and `fractionForm` only go in the object.

### Which language to pass

`locale` is the language **the words are in**, so pass the language your site or app is shown in. If it is not in the table below, `pluralize` throws a `RangeError`.

If the interface has one language, write it in every call: `{ locale: "ru" }`. The result then does not depend on the system of the user, and [TypeScript checks the number of forms](#typescript).

Without `locale`, the package takes the language of the system the code runs on: of the browser, of the phone, or of the server, which knows nothing about the visitor. Leave `locale` out only if the words are always in that language. When they clearly are not, because the language is not in the table or needs a different number of forms, the first form goes with 1 and the second with everything else, as in English.

If you pass fewer forms than the language needs, the last one is used in place of the missing ones.

### Numbers

By default the number is added the way JavaScript writes it: `1.5`, `1234567`. With `numberFormat`, it is written the way the language does:

```ts
const days = ["день", "дня", "дней"];
const ru = { locale: "ru", withNumber: true, numberFormat: true };

pluralize(1.5, days, { locale: "ru", withNumber: true }); // "1.5 дня"
pluralize(1.5, days, ru); // "1,5 дня"
pluralize(-1.5, days, ru); // "-1,5 дня"
pluralize(1234567, days, ru); // "1 234 567 дней"
```

`numberFormat: true` writes the number with [`Intl.NumberFormat`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/NumberFormat) for `locale`, or for the language of the user's system if there is no `locale`. An object adds three settings of `Intl.NumberFormat` to that: `minimumFractionDigits`, `maximumFractionDigits` and `useGrouping`.

The word goes with the number as it is written, not as you passed it:

```ts
const whole = { ...ru, numberFormat: { maximumFractionDigits: 0 } };

pluralize(1.2, days, whole); // "1 день"
pluralize(1.8, days, whole); // "2 дня"
pluralize(1.8, days, { ...whole, withNumber: false }); // "дня"

const tenths = { ...ru, numberFormat: { minimumFractionDigits: 1 } };

pluralize(1, days, tenths); // "1,0 дня"
```

The last line is not a mistake: Russian, English and about half of the other languages take a number written with a fraction for a fraction, even if it is 1.0.

### Fractions

For a number with a fraction, the rules of the language pick one of the forms you passed: `1,5 дня`. Sometimes none of them fits. Russian needs another adjective: `2 рабочих дня`, but `1,5 рабочего дня`. Czech, Lithuanian, Polish and Slovak have a form of their own for fractions: `1,5 dnia` in Polish. Pass that form as `fractionForm`:

```ts
const work = ["рабочий день", "рабочих дня", "рабочих дней"];
const options = {
  locale: "ru",
  withNumber: true,
  numberFormat: true,
  fractionForm: "рабочего дня",
};

pluralize(1, work, options); // "1 рабочий день"
pluralize(2, work, options); // "2 рабочих дня"
pluralize(5, work, options); // "5 рабочих дней"
pluralize(1.5, work, options); // "1,5 рабочего дня"
```

`fractionForm` goes with every number that is written with a fraction, `1,0` too. A number that is rounded to a whole one, such as 1.2 with `maximumFractionDigits: 0`, takes one of the usual forms.

### TypeScript

If `locale` is written in the code, TypeScript checks that there are as many words as the language has forms:

```ts
pluralize(5, ["день", "дня", "дней"], { locale: "ru" }); // OK
pluralize(5, ["день", "дня"], { locale: "ru" }); // Error: Source has 2 element(s) but target requires 3
pluralize(1, ["day", "days", "days"], { locale: "en-US" }); // Error: Source has 3 element(s) but target allows only 2
```

The check works for the settings in an object. There is nothing to check if the words are a `string[]` of unknown length, or if `locale` is a `string` that is only known when the code runs.

In a generic function the language can be a type parameter, which TypeScript does not know yet. A `string[]` is fine there, but a list with a known number of words is rejected. Pass the language as a plain string, or do without the type parameter:

```ts
const days = { ru: ["день", "дня", "дней"], en: ["day", "days"] } as const;

// The language is a type parameter: `locale as string`
function withTypeParameter<Locale extends keyof typeof days>(locale: Locale) {
  return pluralize(5, days[locale], { locale: locale as string });
}

// The language is one of two: nothing else is needed
function withUnion(locale: keyof typeof days) {
  return pluralize(5, days[locale], { locale });
}
```

The type of the settings is exported as `PluralizeOptions`. The type declarations need TypeScript 4.1 or newer.

### React Native

If you always pass `locale`, there is nothing to set up. If you leave it out, install [react-native-localize](https://github.com/zoontek/react-native-localize) (version 2 or 3) as well: the package asks it for the language of the phone. Without it, iOS only reports the languages your app itself declares.

## Order of the forms

| Languages                                                                                                                                                           | Codes                                                                                               | Forms                                                                                                                                                                                                 |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Chinese, Japanese, Korean, Lao, Persian, Thai, Turkish                                                                                                              | `zh` `ja` `ko` `lo` `fa` `th` `tr`                                                                  | 1. any number                                                                                                                                                                                         |
| Basque, Catalan, Danish, Dutch, English, Estonian, Faroese, Finnish, German, Greek, Hebrew, Hungarian, Italian, Norwegian, Portuguese, Spanish, Swedish, Vietnamese | `eu` `ca` `da` `nl` `en` `et` `fo` `fi` `de` `el` `he` `hu` `it` `no` `nb` `nn` `pt` `es` `sv` `vi` | 1. 1<br>2. everything else                                                                                                                                                                            |
| Brazilian Portuguese, French                                                                                                                                        | `pt-BR` `fr`                                                                                        | 1. 0, 1<br>2. everything else                                                                                                                                                                         |
| Icelandic, Macedonian                                                                                                                                               | `is` `mk`                                                                                           | 1. ends in 1, except 11: 1, 21, 101<br>2. everything else: 0, 2, 11, 111                                                                                                                              |
| Shuar                                                                                                                                                               | `jiv`                                                                                               | 1. 0<br>2. everything else                                                                                                                                                                            |
| Belarusian, Bosnian, Croatian, Russian, Serbian, Ukrainian                                                                                                          | `be` `bs` `hr` `ru` `sr` `uk`                                                                       | 1. ends in 1, except 11: 1, 21, 101<br>2. ends in 2–4, except 12–14: 2, 24, 103<br>3. everything else: 0, 5, 11, 12, 111                                                                              |
| Czech, Slovak                                                                                                                                                       | `cs` `sk`                                                                                           | 1. 1<br>2. 2–4<br>3. everything else: 0, 5, 21, 22                                                                                                                                                    |
| Latvian                                                                                                                                                             | `lv`                                                                                                | 1. ends in 0: 0, 10, 100<br>2. ends in 1, except 11: 1, 21, 101<br>3. everything else: 2, 11, 22                                                                                                      |
| Lithuanian                                                                                                                                                          | `lt`                                                                                                | 1. ends in 1, except 11: 1, 21, 101<br>2. ends in 0 or 11–19: 0, 10, 15, 111<br>3. everything else: 2, 9, 22                                                                                          |
| Polish                                                                                                                                                              | `pl`                                                                                                | 1. 1<br>2. ends in 2–4, except 12–14: 2, 24, 103<br>3. everything else: 0, 5, 12, 21                                                                                                                  |
| Romanian                                                                                                                                                            | `ro`                                                                                                | 1. 1<br>2. 0 or ends in 01–19: 0, 2, 19, 101<br>3. everything else: 20, 21, 100                                                                                                                       |
| Maltese                                                                                                                                                             | `mt`                                                                                                | 1. 1<br>2. 0 or ends in 01–10: 0, 2, 10, 101<br>3. ends in 11–19: 11, 19, 111<br>4. everything else: 20, 21, 100                                                                                      |
| Scottish Gaelic                                                                                                                                                     | `gd`                                                                                                | 1. 1, 11<br>2. 2, 12<br>3. 3–10, 13–19<br>4. everything else: 0, 20, 21                                                                                                                               |
| Slovenian, Lower Sorbian, Upper Sorbian                                                                                                                             | `sl` `dsb` `hsb`                                                                                    | 1. ends in 01: 1, 101<br>2. ends in 02: 2, 102<br>3. ends in 03–04: 3, 4, 103<br>4. everything else: 0, 5, 11, 21                                                                                     |
| Breton                                                                                                                                                              | `br`                                                                                                | 1. ends in 1, except 11, 71, 91: 1, 21<br>2. ends in 2, except 12, 72, 92: 2, 22<br>3. ends in 3, 4, 9, except 10–19, 70–79, 90–99: 3, 29<br>4. millions: 1000000<br>5. everything else: 0, 5, 11, 71 |
| Irish                                                                                                                                                               | `ga`                                                                                                | 1. 1<br>2. 2<br>3. 3–6<br>4. 7–10<br>5. everything else: 0, 11, 21                                                                                                                                    |
| Arabic                                                                                                                                                              | `ar`                                                                                                | 1. 1<br>2. 2<br>3. ends in 03–10: 3, 10, 103<br>4. ends in 11–99: 11, 99, 111<br>5. everything else: 100, 101, 102<br>6. 0                                                                            |
| Welsh                                                                                                                                                               | `cy`                                                                                                | 1. 0<br>2. 1<br>3. 2<br>4. 3<br>5. 6<br>6. everything else: 4, 5, 7                                                                                                                                   |

The rules are the ones [Mozilla used to translate Firefox](https://github.com/mozilla/gecko-dev/blob/esr102/intl/locale/PluralForm.jsm).

Fractions work too: 1.5 синицы. Czech, Lithuanian, Polish and Slovak have one more form for them, which is not in this list, so they get the last one unless you pass [`fractionForm`](#fractions).

## License

[MIT](https://github.com/kodozorro/pluralizer/blob/main/LICENSE)
