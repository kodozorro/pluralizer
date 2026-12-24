const assert = require("node:assert/strict");
const { test } = require("node:test");

const { pluralize } = require("@kodozorro/pluralizer");

const work = ["рабочий день", "рабочих дня", "рабочих дней"];
const ru = { locale: "ru", withNumber: true, numberFormat: true };
const options = { ...ru, fractionForm: "рабочего дня" };

test("has a form of its own for a fraction", () => {
  assert.equal(pluralize(1, work, options), "1 рабочий день");
  assert.equal(pluralize(2, work, options), "2 рабочих дня");
  assert.equal(pluralize(5, work, options), "5 рабочих дней");
  assert.equal(pluralize(1.5, work, options), "1,5 рабочего дня");
  assert.equal(pluralize(-1.5, work, options), "-1,5 рабочего дня");
  assert.equal(
    pluralize(1.5, work, { ...options, after: true }),
    "рабочего дня 1,5",
  );
});

test("follows the rules of the language without `fractionForm`", () => {
  assert.equal(pluralize(1.5, work, ru), "1,5 рабочих дня");
  assert.equal(
    pluralize(1.5, work, { ...ru, fractionForm: undefined }),
    "1,5 рабочих дня",
  );
});

test("goes by the number as it is written", () => {
  const rounded = { ...options, numberFormat: { maximumFractionDigits: 0 } };
  const tenths = { ...options, numberFormat: { minimumFractionDigits: 1 } };

  assert.equal(pluralize(1.2, work, rounded), "1 рабочий день");
  assert.equal(pluralize(1.8, work, rounded), "2 рабочих дня");
  assert.equal(pluralize(1, work, tenths), "1,0 рабочего дня");
  assert.equal(pluralize(5, work, tenths), "5,0 рабочего дня");
  assert.equal(pluralize(1.0004, work, options), "1 рабочий день");
});

test("goes by the number itself if it is written as it is", () => {
  const asItIs = { ...options, numberFormat: false };

  assert.equal(pluralize(1, work, asItIs), "1 рабочий день");
  assert.equal(pluralize(22, work, asItIs), "22 рабочих дня");
  assert.equal(pluralize(1.5, work, asItIs), "1.5 рабочего дня");
  assert.equal(pluralize(-0.25, work, asItIs), "-0.25 рабочего дня");
  assert.equal(pluralize(1e-7, work, asItIs), "1e-7 рабочего дня");
  assert.equal(pluralize(1e21, work, asItIs), "1e+21 рабочих дней");
  assert.equal(pluralize(Infinity, work, asItIs), "Infinity рабочих дня");
});

test("works without the number", () => {
  const fractionForm = "рабочего дня";

  assert.equal(
    pluralize(1.5, work, { locale: "ru", fractionForm }),
    fractionForm,
  );
  assert.equal(
    pluralize(2, work, { locale: "ru", fractionForm }),
    "рабочих дня",
  );
});

test("takes an empty string for a form", () => {
  const endings = ["ь", "я", "ей"];
  const withEnding = (number) =>
    `дн${pluralize(number, endings, { locale: "ru", fractionForm: "" })}`;

  assert.equal(withEnding(5), "дней");
  assert.equal(withEnding(1.5), "дн");
});

test("replaces the choice of the language for every fraction", () => {
  // Croatian looks at the last digit of a fraction, Polish has no form for it
  const hr = { locale: "hr", fractionForm: "x" };
  const pl = { locale: "pl", withNumber: true, numberFormat: true };

  assert.equal(pluralize(1.1, ["a", "b", "c"], hr), "x");
  assert.equal(pluralize(1.5, ["a", "b", "c"], hr), "x");
  assert.equal(pluralize(21, ["a", "b", "c"], hr), "a");
  assert.equal(
    pluralize(1.5, ["dzień", "dni", "dni"], { ...pl, fractionForm: "dnia" }),
    "1,5 dnia",
  );
  assert.equal(pluralize(1.5, ["dzień", "dni", "dni"], pl), "1,5 dni");
});

test("still throws if the language is not supported", () => {
  assert.throws(
    () => pluralize(1.5, work, { locale: "xx", fractionForm: "рабочего дня" }),
    { name: "RangeError", message: /^Unsupported locale "xx"/ },
  );
});
