const assert = require("node:assert/strict");
const { beforeEach, mock, test } = require("node:test");

const { default: defaultExport, pluralize } = require("@kodozorro/pluralizer");

const loadedAtStart = Object.keys(require.cache);

let systemLocale;
mock.method(Intl, "DateTimeFormat", function () {
  return { resolvedOptions: () => ({ locale: systemLocale }) };
});

beforeEach(() => {
  systemLocale = "en-US";
});

// Numbers that go with the first form, with the second one and so on
const wholeNumbers = {
  "zh ja ko fa tr th lo": [[0, 1, 2, 5, 11, 21, 100]],
  "da nl en fo de nb nn no sv et fi hu eu el he it pt es ca vi": [
    [1],
    [0, 2, 5, 11, 21, 101],
  ],
  "fr pt-BR": [
    [0, 1],
    [2, 5, 11, 21, 101],
  ],
  lv: [
    [0, 10, 20, 100],
    [1, 21, 101, 121],
    [2, 9, 11, 19, 22, 111],
  ],
  gd: [
    [1, 11],
    [2, 12],
    [3, 10, 13, 19],
    [0, 20, 21, 22, 101, 111],
  ],
  ro: [[1], [0, 2, 9, 10, 19, 101, 119], [20, 21, 99, 100, 120]],
  lt: [
    [1, 21, 101, 121],
    [0, 10, 11, 19, 20, 100, 111, 119],
    [2, 9, 22, 29, 102],
  ],
  "be ru uk": [
    [1, 21, 101, 121],
    [2, 3, 4, 22, 24, 102, 122],
    [0, 5, 10, 11, 12, 14, 20, 25, 100, 111, 112, 114, 211],
  ],
  "sk cs": [[1], [2, 3, 4], [0, 5, 11, 12, 21, 22, 101, 102]],
  pl: [
    [1],
    [2, 3, 4, 22, 24, 102, 122],
    [0, 5, 11, 12, 14, 21, 25, 101, 111, 112, 114],
  ],
  "sl hsb dsb sb": [
    [1, 101, 201],
    [2, 102, 202],
    [3, 4, 103, 104],
    [0, 5, 11, 12, 13, 21, 22, 100, 111],
  ],
  "ga gd-ie": [[1], [2], [3, 6], [7, 10], [0, 11, 12, 21, 101]],
  ar: [
    [1],
    [2],
    [3, 10, 103, 110],
    [11, 21, 99, 111, 199],
    [100, 101, 102, 200, 1000],
    [0],
  ],
  mt: [
    [1],
    [0, 2, 9, 10, 101, 110],
    [11, 19, 111, 119],
    [20, 21, 99, 100, 120],
  ],
  "is mk": [
    [1, 21, 101, 121],
    [0, 2, 10, 11, 20, 111, 211],
  ],
  br: [
    [1, 21, 61, 81, 101],
    [2, 22, 62, 82, 102],
    [3, 4, 9, 23, 29, 103],
    [1_000_000, 2_000_000],
    [0, 5, 10, 11, 12, 13, 19, 71, 72, 79, 91, 94, 100],
  ],
  jiv: [[0], [1, 2, 11, 100]],
  cy: [[0], [1], [2], [3], [6], [4, 5, 7, 10, 11, 13, 16, 101]],
  "bs hr sr": [
    [1, 21, 101, 121],
    [2, 3, 4, 22, 24, 102],
    [0, 5, 10, 11, 12, 14, 20, 111, 112, 114],
  ],
};

const wordsFor = (locale) => {
  const [, numbersByForm] = Object.entries(wholeNumbers).find(([locales]) =>
    locales.split(" ").includes(locale),
  );
  return numbersByForm.map((_, index) => `form ${index + 1}`);
};

for (const [locales, numbersByForm] of Object.entries(wholeNumbers)) {
  test(`picks the form for a whole number: ${locales}`, () => {
    for (const locale of locales.split(" ")) {
      const words = wordsFor(locale);

      numbersByForm.forEach((numbers, index) => {
        for (const number of numbers) {
          const actual = pluralize(number, words, false, false, locale);
          assert.equal(actual, words[index], `${locale}, ${number}`);
        }
      });
    }
  });
}

test("picks the form for a fraction", () => {
  const cases = [
    ["en", 1.5, 2],
    ["fr", 1.5, 1],
    ["fr", 2.5, 2],
    ["ro", 20.5, 2],
    ["ru", 1.1, 2],
    ["ru", 1.5, 2],
    ["cs", 2.5, 3],
    ["pl", 2.5, 3],
    ["sl", 1.5, 3],
    ["hsb", 0.2, 2],
    ["lv", 0.1, 2],
    ["lv", 0.5, 3],
    ["is", 1.1, 1],
    ["hr", 1.1, 1],
    ["hr", 1.2, 2],
    ["hr", 0.11, 3],
  ];

  for (const [locale, number, form] of cases) {
    const words = wordsFor(locale);
    const actual = pluralize(number, words, false, false, locale);
    assert.equal(actual, words[form - 1], `${locale}, ${number}`);
  }
});

test("ignores the sign", () => {
  assert.equal(pluralize(-1, ["bird", "birds"], true), "-1 bird");
  assert.equal(pluralize(-5, ["bird", "birds"], true), "-5 birds");
});

test("puts the number before or after the word", () => {
  const words = ["bird", "birds"];

  assert.equal(pluralize(5, words), "birds");
  assert.equal(pluralize(5, words, true), "5 birds");
  assert.equal(pluralize(5, words, true, true), "birds 5");
  assert.equal(pluralize(5, words, false, true), "birds");
});

test("returns an empty form as it is", () => {
  assert.equal(`bird${pluralize(1, ["", "s"])}`, "bird");
  assert.equal(`bird${pluralize(2, ["", "s"])}`, "birds");
});

test("uses the last form in place of a missing one", () => {
  const words = ["синица", "синицы"];

  assert.equal(pluralize(5, words, true, false, "ru"), "5 синицы");
});

test("understands a locale in any notation", () => {
  const words = ["синица", "синицы", "синиц"];

  for (const locale of ["ru", "RU", "ru-RU", "ru_RU", "ru-Cyrl-RU"]) {
    assert.equal(pluralize(5, words, false, false, locale), "синиц", locale);
  }
});

test("tells Brazilian Portuguese from European", () => {
  const words = ["pássaro", "pássaros"];

  assert.equal(pluralize(0, words, true, false, "pt-BR"), "0 pássaro");
  assert.equal(pluralize(0, words, true, false, "pt-PT"), "0 pássaros");
});

test("throws if the language is not supported", () => {
  assert.throws(() => pluralize(1, ["a", "b"], false, false, "xx"), {
    name: "RangeError",
    message: /^Unsupported locale "xx"\. Supported languages: .*\bru\b/,
  });
});

test("uses the language of the system by default", () => {
  systemLocale = "ru-RU";
  assert.equal(pluralize(5, ["синица", "синицы", "синиц"]), "синиц");

  systemLocale = "pt-BR";
  assert.equal(pluralize(0, ["pássaro", "pássaros"]), "pássaro");
});

test("does not apply the system language to words in another one", () => {
  const words = ["bird", "birds"];

  // Japanese has one form, Russian three, Welsh six, Hindi is not supported
  for (const locale of ["ja-JP", "ru-RU", "cy-GB", "hi-IN"]) {
    systemLocale = locale;
    assert.equal(pluralize(1, words, true), "1 bird", locale);
    assert.equal(pluralize(21, words, true), "21 birds", locale);
  }
});

test("has the same function as the default export", () => {
  assert.equal(defaultExport, pluralize);
});

test("works as an ES module", async () => {
  const module = await import("@kodozorro/pluralizer");

  assert.equal(module.default, module.pluralize);
  assert.equal(module.pluralize(5, ["bird", "birds"], true), "5 birds");
});

test("loads nothing from React Native outside of it", () => {
  assert.deepEqual(
    loadedAtStart.filter((path) => /react-native|\.native\./.test(path)),
    [],
  );
});

const loadNativeEntry = (localize) => {
  const entry = require.resolve("../dist/commonjs/index.native.js");

  delete require.cache[entry];
  require.cache[require.resolve("react-native-localize")] = localize;
  return require(entry).pluralize;
};

test("asks react-native-localize for the language in React Native", () => {
  let locales = [{ languageTag: "ru-RU" }];
  const pluralizeNative = loadNativeEntry({
    exports: { getLocales: () => locales },
    loaded: true,
  });

  assert.equal(pluralizeNative(5, ["синица", "синицы", "синиц"]), "синиц");

  // The number is written in the language of the phone too
  assert.equal(
    pluralizeNative(1.5, ["синица", "синицы", "синиц"], {
      withNumber: true,
      numberFormat: true,
    }),
    "1,5 синицы",
  );

  locales = [];
  assert.equal(pluralizeNative(5, ["bird", "birds"]), "birds");
});

test("does without react-native-localize in React Native", () => {
  const pluralizeNative = loadNativeEntry({
    get exports() {
      throw new Error("Cannot find module");
    },
    loaded: true,
  });

  systemLocale = "ru-RU";
  assert.equal(pluralizeNative(5, ["синица", "синицы", "синиц"]), "синиц");
});
