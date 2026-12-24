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

pluralize(1, ["bird", "birds"], true, false, "en"); // "1 bird"
pluralize(5, ["bird", "birds"], true, false, "en"); // "5 birds"

const words = ["синица", "синицы", "синиц"];

pluralize(1, words, true, false, "ru"); // "1 синица"
pluralize(3, words, true, false, "ru"); // "3 синицы"
pluralize(5, words, true, false, "ru"); // "5 синиц"
```

CommonJS works too: `const { pluralize } = require("@kodozorro/pluralizer")`.

Only the first two arguments are required:

```ts
pluralize(number, words, withNumber, after, locale);
```

| Argument     | Type       | Meaning                                                                             |
| ------------ | ---------- | ----------------------------------------------------------------------------------- |
| `number`     | `number`   | The number the word goes with                                                       |
| `words`      | `string[]` | All forms of the word, in the [order its language needs](#order-of-the-forms)       |
| `withNumber` | `boolean`  | Add the number before the word: `5 birds`                                           |
| `after`      | `boolean`  | Together with `withNumber`, put the number after the word: `birds 5`                |
| `locale`     | `string`   | Language of the words: `ru`, `pt-BR`. By default, the language of the user's system |

### Which language to pass

`locale` is the language **the words are in**, so pass the language your site or app is shown in. If it is not in the table below, `pluralize` throws a `RangeError`.

Without `locale`, the package takes the language of the system the code runs on: of the browser, of the phone, or of the server, which knows nothing about the visitor. Leave `locale` out only if the words are always in that language. When they clearly are not, because the language is not in the table or needs a different number of forms, the first form goes with 1 and the second with everything else, as in English.

If you pass fewer forms than the language needs, the last one is used in place of the missing ones.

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

Fractions work too: 1.5 синицы. Czech, Lithuanian, Polish and Slovak have one more form for them, which is not in this list, so they get the last one.

## License

[MIT](https://github.com/kodozorro/pluralizer/blob/main/LICENSE)
