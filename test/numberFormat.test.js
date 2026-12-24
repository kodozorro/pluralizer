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
const ru = { locale: "ru", withNumber: true, numberFormat: true };

// The space inside "1 234" is not the same in all versions of Node.js
const write = (number, locale, settings) =>
  new Intl.NumberFormat(locale, settings).format(number);

test("writes the number the way the language does", () => {
  assert.equal(pluralize(1.5, days, ru), "1,5 дня");
  assert.equal(pluralize(-1.5, days, ru), "-1,5 дня");
  assert.equal(pluralize(1.5, days, { ...ru, after: true }), "дня 1,5");
  assert.equal(
    pluralize(1234567.891, days, ru),
    `${write(1234567.891, "ru")} дня`,
  );
  assert.equal(
    pluralize(1.5, ["day", "days"], { ...ru, locale: "en" }),
    "1.5 days",
  );
  assert.equal(
    pluralize(1234567.891, ["Tag", "Tage"], { ...ru, locale: "de" }),
    "1.234.567,891 Tage",
  );
});

test("leaves the number as it is without `numberFormat`", () => {
  assert.equal(pluralize(1.5, days, true, false, "ru"), "1.5 дня");
  assert.equal(pluralize(1.5, days, { ...ru, numberFormat: false }), "1.5 дня");
  assert.equal(
    pluralize(1.5, days, { locale: "ru", withNumber: true }),
    "1.5 дня",
  );
  assert.equal(
    pluralize(1234567, days, { ...ru, numberFormat: undefined }),
    "1234567 дней",
  );
});

test("takes settings of `Intl.NumberFormat`", () => {
  const withFormat = (numberFormat) =>
    pluralize(1234.5, days, { ...ru, numberFormat });

  assert.equal(withFormat({ useGrouping: false }), "1234,5 дня");
  assert.equal(
    withFormat({ useGrouping: false, minimumFractionDigits: 2 }),
    "1234,50 дня",
  );
  assert.equal(
    withFormat({ useGrouping: false, maximumFractionDigits: 0 }),
    "1235 дней",
  );
  assert.equal(
    withFormat({ minimumFractionDigits: 3 }),
    `${write(1234.5, "ru", { minimumFractionDigits: 3 })} дня`,
  );
});

test("takes only the settings it knows", () => {
  const numberFormat = { style: "percent", maximumFractionDigits: 1 };

  assert.equal(pluralize(0.55, days, { ...ru, numberFormat }), "0,6 дня");
});

test("understands a locale in any notation", () => {
  for (const locale of ["ru", "RU", "ru-RU", "ru_RU", "ru-Cyrl-RU"]) {
    assert.equal(pluralize(1.5, days, { ...ru, locale }), "1,5 дня", locale);
  }
});

test("picks the word for the number as it is written", () => {
  const rounded = { ...ru, numberFormat: { maximumFractionDigits: 0 } };
  const tenths = { ...ru, numberFormat: { maximumFractionDigits: 1 } };

  assert.equal(pluralize(1.2, days, rounded), "1 день");
  assert.equal(pluralize(1.8, days, rounded), "2 дня");
  assert.equal(pluralize(4.5, days, rounded), "5 дней");
  assert.equal(pluralize(20.5, days, rounded), "21 день");
  assert.equal(pluralize(-1.8, days, rounded), "-2 дня");
  assert.equal(pluralize(1.96, days, tenths), "2 дня");
  assert.equal(pluralize(1.94, days, tenths), "1,9 дня");

  // `Intl.NumberFormat` keeps three digits after the point by default
  assert.equal(pluralize(1.0004, days, ru), "1 день");
  assert.equal(pluralize(0.9996, days, ru), "1 день");
  assert.equal(pluralize(1.0006, days, ru), "1,001 дня");
});

test("rounds the same way if the number is left out", () => {
  const rounded = { locale: "ru", numberFormat: { maximumFractionDigits: 0 } };

  assert.equal(pluralize(1.2, days, rounded), "день");
  assert.equal(pluralize(1.8, days, rounded), "дня");
  assert.equal(pluralize(4.5, days, rounded), "дней");
  assert.equal(pluralize(1.2, days, { ...rounded, withNumber: false }), "день");
});

test("takes the zeros it adds to a number for a fraction", () => {
  const tenths = { ...ru, numberFormat: { minimumFractionDigits: 1 } };

  assert.equal(pluralize(1, days, tenths), "1,0 дня");
  assert.equal(pluralize(5, days, tenths), "5,0 дня");
  assert.equal(pluralize(1, days, { ...tenths, withNumber: false }), "дня");
  assert.equal(
    pluralize(1, ["day", "days"], { ...tenths, locale: "en" }),
    "1.0 days",
  );
});

test("knows which languages take 1.0 for a fraction", () => {
  // Language, number of forms, the form for 1 and the form for 1.0
  const cases = [
    ["en", 2, 1, 2],
    ["ro", 3, 1, 2],
    ["ru", 3, 1, 2],
    ["cs", 3, 1, 3],
    ["pl", 3, 1, 3],
    ["sl", 4, 1, 3],
    ["hsb", 4, 1, 4],
    ["mk", 2, 1, 2],
    ["hr", 3, 1, 3],
    // Here 1.0 goes like 1
    ["fr", 2, 1, 1],
    ["lv", 3, 2, 2],
    ["lt", 3, 1, 1],
    ["gd", 4, 1, 1],
    ["ga", 5, 1, 1],
    ["ar", 6, 1, 1],
    ["mt", 4, 1, 1],
    ["br", 5, 1, 1],
    ["cy", 6, 2, 2],
  ];

  for (const [locale, formCount, formOfOne, formOfOnePointZero] of cases) {
    const words = Array.from({ length: formCount }, (_, i) => `form ${i + 1}`);
    const numberFormat = { minimumFractionDigits: 1 };

    assert.equal(
      pluralize(1, words, { locale, numberFormat: true }),
      `form ${formOfOne}`,
      `${locale}, 1`,
    );
    assert.equal(
      pluralize(1, words, { locale, numberFormat }),
      `form ${formOfOnePointZero}`,
      `${locale}, 1.0`,
    );
  }
});

test("looks at the last digit that is written", () => {
  // 0.1 ends in 1, 0.10 ends in 0
  const cases = [
    ["hr", 3, 0.1, 1, 1],
    ["hr", 3, 0.1, 2, 3],
    ["mk", 2, 1.1, 1, 1],
    ["mk", 2, 1.1, 2, 2],
    ["lv", 3, 0.1, 1, 2],
    ["lv", 3, 0.1, 2, 3],
    ["hsb", 4, 0.2, 1, 2],
    ["hsb", 4, 0.2, 2, 4],
  ];

  for (const [
    locale,
    formCount,
    number,
    minimumFractionDigits,
    form,
  ] of cases) {
    const words = Array.from({ length: formCount }, (_, i) => `form ${i + 1}`);
    const numberFormat = { minimumFractionDigits };

    assert.equal(
      pluralize(number, words, { locale, numberFormat }),
      `form ${form}`,
      `${locale}, ${number}, ${minimumFractionDigits}`,
    );
  }
});

test("does not depend on the digits and separators of the language", () => {
  // A space inside the number
  assert.equal(pluralize(1005, days, ru), `${write(1005, "ru")} дней`);
  assert.equal(pluralize(2001, days, ru), `${write(2001, "ru")} день`);

  // A point between thousands
  assert.equal(
    pluralize(1001, ["dzień", "dni", "dni"], { ...ru, locale: "de" }),
    "1.001 dni",
  );

  // Arabic digits
  const arabic = { ...ru, locale: "ru-u-nu-arab" };
  const rounded = { ...arabic, numberFormat: { maximumFractionDigits: 0 } };

  assert.equal(pluralize(1.8, days, rounded), "٢ дня");
  assert.equal(pluralize(21, days, arabic), "٢١ день");
  assert.equal(
    pluralize(2.5, ["a", "b", "c", "d", "e", "f"], { ...ru, locale: "ar-EG" }),
    `${write(2.5, "ar-EG")} e`,
  );
});

test("writes a number that is not finite as the language does", () => {
  // Such a number is not whole, so it gets the form for a fraction, as before
  assert.equal(pluralize(Infinity, days, true, false, "ru"), "Infinity дня");
  assert.equal(pluralize(NaN, days, true, false, "ru"), "NaN дня");

  assert.equal(pluralize(Infinity, days, ru), "∞ дня");
  assert.equal(pluralize(-Infinity, days, ru), "-∞ дня");
  assert.equal(pluralize(NaN, days, ru), `${write(NaN, "ru")} дня`);
});

test("writes the number in the language of the system by default", () => {
  const options = { withNumber: true, numberFormat: true };

  systemLocale = "ru-RU";
  assert.equal(pluralize(1.5, days, options), "1,5 дня");

  // English words on a German system: the number is still written in German
  systemLocale = "de-DE";
  assert.equal(pluralize(1234.5, ["bird", "birds"], options), "1.234,5 birds");
});
