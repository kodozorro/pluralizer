const assert = require("node:assert/strict");
const { beforeEach, mock, test } = require("node:test");

const { pluralize } = require("@kodozorro/pluralizer");

let systemLocale;
mock.method(Intl, "DateTimeFormat", function () {
  return { resolvedOptions: () => ({ locale: systemLocale }) };
});

beforeEach(() => {
  systemLocale = "en-US";
});

const days = ["день", "дня", "дней"];

// Numbers that go with the first form, with the second one and so on
const numbersByForm = {
  ru: [
    [1, 21, -1],
    [2, 22, -2, 0.5, 1.5, -1.5],
    [0, 5, 11, 12, 13, 14, 25, 111, 112, 113, 114],
  ],
  en: [
    [1, -1],
    [0, 2, 5, 11, 12, 13, 14, 21, 22, 25, 111, 112, 113, 114, -2, 0.5, 1.5],
  ],
  pl: [
    [1, -1],
    [2, 22, -2],
    [0, 5, 11, 12, 13, 14, 21, 25, 111, 112, 113, 114, 0.5, 1.5, -1.5],
  ],
  ar: [
    [1, -1],
    [2, -2],
    [5],
    [11, 12, 13, 14, 21, 22, 25, 111, 112, 113, 114],
    [0.5, 1.5, -1.5],
    [0],
  ],
};

for (const [locale, forms] of Object.entries(numbersByForm)) {
  test(`gives the same whichever way the settings come: ${locale}`, () => {
    const words = forms.map((_, index) => `form ${index + 1}`);
    const flags = [undefined, false, true];

    forms.forEach((numbers, index) => {
      for (const number of numbers) {
        for (const withNumber of flags) {
          for (const after of flags) {
            const word = words[index];
            const expected = !withNumber
              ? word
              : after
                ? `${word} ${number}`
                : `${number} ${word}`;
            const message = `${number}, ${withNumber}, ${after}`;

            assert.equal(
              pluralize(number, words, withNumber, after, locale),
              expected,
              message,
            );
            assert.equal(
              pluralize(number, words, { locale, withNumber, after }),
              expected,
              message,
            );
          }
        }
      }
    });
  });
}

test("takes the settings as an object", () => {
  assert.equal(pluralize(22, days, true, false, "ru"), "22 дня");
  assert.equal(
    pluralize(22, days, { locale: "ru", withNumber: true }),
    "22 дня",
  );
  assert.equal(pluralize(22, days, { locale: "ru" }), "дня");
  assert.equal(
    pluralize(22, days, { locale: "ru", withNumber: true, after: true }),
    "дня 22",
  );
});

test("leaves the number out by default", () => {
  assert.equal(pluralize(22, days, { locale: "ru" }), "дня");
  assert.equal(pluralize(22, days, { locale: "ru", after: true }), "дня");
  assert.equal(
    pluralize(22, days, { locale: "ru", withNumber: false, after: true }),
    "дня",
  );
  assert.equal(pluralize(5, ["bird", "birds"], {}), "birds");
});

test("takes nothing in place of the settings", () => {
  const words = ["bird", "birds"];

  assert.equal(pluralize(5, words, undefined), "birds");
  assert.equal(pluralize(5, words, null), "birds");
  assert.equal(pluralize(5, words, undefined, true), "birds");
  assert.equal(pluralize(5, days, undefined, undefined, "ru"), "дней");
  assert.equal(pluralize(5, days, true, undefined, "ru"), "5 дней");
  assert.equal(pluralize(5, days, { locale: undefined }), "дня");
});

test("takes the language from the settings, not from the system", () => {
  // Three Russian forms on an English system: the words do not fit English
  assert.equal(pluralize(5, days, { withNumber: true }), "5 дня");
  assert.equal(
    pluralize(5, days, { locale: "ru", withNumber: true }),
    "5 дней",
  );

  systemLocale = "ru-RU";
  assert.equal(pluralize(5, days, { withNumber: true }), "5 дней");
  assert.equal(pluralize(1, ["day", "days"], { locale: "en" }), "day");
  assert.equal(pluralize(21, ["day", "days"], { locale: "en" }), "days");
});

test("throws if the language in the settings is not supported", () => {
  assert.throws(() => pluralize(1, ["a", "b"], { locale: "xx" }), {
    name: "RangeError",
    message: /^Unsupported locale "xx"\. Supported languages: .*\bru\b/,
  });
});

test("uses the last form in place of a missing one", () => {
  const words = ["синица", "синицы"];

  assert.equal(
    pluralize(5, words, { locale: "ru", withNumber: true }),
    "5 синицы",
  );
});
