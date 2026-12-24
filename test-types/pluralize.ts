// Examples that TypeScript has to accept or to reject. They are compiled,
// never run: `npm run check` takes the package from `src`, and `npm test`
// takes it the way an app does, from `dist`.
import pluralize, {
  pluralize as named,
  type PluralizeOptions,
} from "@kodozorro/pluralizer";

const days = ["день", "дня", "дней"] as const;

declare const someWords: string[];
declare const someLocale: string;
declare const ruOrEn: "ru" | "en";

/** Does not compile if the value is not a string. */
const expectString = (value: string): string => value;

// The settings come as an object or one by one
expectString(pluralize(22, days));
expectString(named(22, days, {}));
expectString(pluralize(22, days, { locale: "ru" }));
expectString(pluralize(22, days, { locale: "ru", withNumber: true }));
expectString(pluralize(22, days, { withNumber: true, after: true }));
expectString(pluralize(22, days, true));
expectString(pluralize(22, days, true, false, "ru"));
expectString(pluralize(22, days, undefined, undefined, "ru"));

// The settings can be kept in a constant
const ru = { locale: "ru", withNumber: true, numberFormat: true } as const;
const rounded = { ...ru, numberFormat: { maximumFractionDigits: 0 } };
const typed: PluralizeOptions = { locale: "ru", fractionForm: "" };

pluralize(1.5, days, ru);
pluralize(1.5, days, { ...ru, after: true });
pluralize(1.2, days, rounded);
pluralize(1.2, days, { ...rounded, withNumber: false });
pluralize(1.5, days, { ...ru, fractionForm: "рабочего дня" });
pluralize(1.5, days, typed);
pluralize(1, days, {
  numberFormat: {
    minimumFractionDigits: 1,
    maximumFractionDigits: 2,
    useGrouping: false,
  },
});

// As many forms as the language has
pluralize(5, ["день", "дня", "дней"], { locale: "ru" });
pluralize(5, days, { locale: "ru-RU" });
pluralize(5, days, { locale: "ru_RU" });
pluralize(5, days, { locale: "RU" });
pluralize(5, days, { locale: "ru-Cyrl-RU" });
pluralize(1, ["day", "days"], { locale: "en" });
pluralize(1, ["day", "days"], { locale: "en-US" });
pluralize(0, ["pássaro", "pássaros"], { locale: "pt-BR" });
pluralize(0, ["pássaro", "pássaros"], { locale: "pt_BR" });
pluralize(1, ["日"], { locale: "ja" });
pluralize(1, ["a", "b", "c", "d", "e", "f"], { locale: "ar" });

// A locale with a region can have a rule of its own
pluralize(1, ["a", "b", "c", "d"], { locale: "gd" });
pluralize(1, ["a", "b", "c", "d", "e"], { locale: "gd-IE" });

// @ts-expect-error Russian needs three forms
pluralize(5, ["день", "дня"], { locale: "ru" });
// @ts-expect-error English has two forms
pluralize(1, ["day", "days", "days"], { locale: "en" });
// @ts-expect-error
pluralize(5, ["день", "дня"], { locale: "ru-RU" });
// @ts-expect-error
pluralize(5, ["день", "дня"], { locale: "ru_RU" });
// @ts-expect-error
pluralize(5, ["день", "дня"] as const, { locale: "RU" });
// @ts-expect-error
pluralize(1, ["a", "b", "c", "d", "e"], { locale: "gd" });
// @ts-expect-error
pluralize(1, ["a", "b", "c", "d"], { locale: "gd_ie" });
// @ts-expect-error The language is known from a constant too
pluralize(1.5, ["день", "дня"], ru);
// @ts-expect-error
pluralize(1.5, ["день", "дня"], { ...rounded, withNumber: false });

// One of several languages: the words have to fit at least one of them
pluralize(5, days, { locale: ruOrEn });
pluralize(5, ["day", "days"], { locale: ruOrEn });
// @ts-expect-error
pluralize(5, ["a", "b", "c", "d"], { locale: ruOrEn });

// Nothing to check if the number of words or the language is not known
// until the code runs
pluralize(5, someWords, { locale: "ru" });
pluralize(5, ["день", "дня"], { locale: someLocale });
pluralize(5, ["день", "дня"], { withNumber: true });
pluralize(5, ["день", "дня"], typed);
pluralize(5, ["день", "дня"]);

// A language the package does not know is an error only when the code runs
pluralize(5, ["a", "b"], { locale: "xx" });

// The settings given one by one are checked as before, that is, not at all
pluralize(5, ["день", "дня"], true, false, "ru");
pluralize(1, ["day", "days", "days"], false, false, "en");

// @ts-expect-error No such setting
pluralize(5, days, { locale: "ru", withNumbers: true });
// @ts-expect-error Only three settings of `Intl.NumberFormat` are taken
pluralize(5, days, { locale: "ru", numberFormat: { style: "percent" } });
// @ts-expect-error
pluralize(5, days, { locale: "ru", numberFormat: "1.0" });
// @ts-expect-error
pluralize(5, days, { locale: "ru", fractionForm: 5 });
// @ts-expect-error
pluralize(5, days, { locale: 5 });
// @ts-expect-error Either an object or one by one
pluralize(5, days, { locale: "ru" }, true);
// @ts-expect-error
pluralize(5, days, true, false, { locale: "ru" });
// @ts-expect-error
pluralize("5", days, { locale: "ru" });
// @ts-expect-error
pluralize(5, [1, 2, 3], { locale: "ru" });
// @ts-expect-error
pluralize(5, "день", { locale: "ru" });
