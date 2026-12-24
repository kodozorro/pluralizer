/**
 * How to write a number. `true` writes it the way the language does, and an
 * object adds settings of `Intl.NumberFormat` to that.
 */
export type NumberFormat =
  | boolean
  | Pick<
      Intl.NumberFormatOptions,
      "minimumFractionDigits" | "maximumFractionDigits" | "useGrouping"
    >;

type Settings = Exclude<NumberFormat, boolean>;

/** What is left of a number once it is written out. */
export interface WrittenNumber {
  /** The number without its sign. */
  readonly n: number;
  /** The digits after its decimal point, zeros at the end included. */
  readonly fraction: string;
}

const getSettings = (numberFormat: NumberFormat): Settings =>
  typeof numberFormat === "object" ? numberFormat : {};

// `Intl.NumberFormat` is slow to make, so each one is made once
const formatters = new Map<string, Intl.NumberFormat>();

// Takes only these settings. Others, such as percents, turn the number into
// one that needs a different word.
const getFormatter = (
  locale: string,
  { minimumFractionDigits, maximumFractionDigits, useGrouping }: Settings,
): Intl.NumberFormat => {
  const settings = {
    minimumFractionDigits,
    maximumFractionDigits,
    useGrouping,
  };
  const key = [locale, ...Object.values(settings)].join();
  let formatter = formatters.get(key);

  if (!formatter) {
    formatter = new Intl.NumberFormat(locale, settings);
    formatters.set(key, formatter);
  }
  return formatter;
};

/** Digits after the decimal point of a number that is not whole. */
const getFraction = (n: number): string => {
  const [mantissa = "", exponent] = String(n).split("e");
  const [whole = "", fraction = ""] = mantissa.split(".");

  // 1.5e-7 is 0.00000015
  return exponent
    ? "0".repeat(-Number(exponent) - 1) + whole + fraction
    : fraction;
};

/** Writes a number the way a language does: 1.5 is "1,5" in Russian. */
export const formatNumber = (
  number: number,
  locale: string,
  numberFormat: NumberFormat,
): string =>
  getFormatter(locale.replace(/_/g, "-"), getSettings(numberFormat)).format(
    number,
  );

/**
 * Tells what a number looks like once it is written: 1.8 is 2 if the format
 * leaves it no fraction, and 1 gets the fraction "0" if the format adds it.
 * Without a format, the number is written as it is.
 */
export const readNumber = (
  number: number,
  numberFormat?: NumberFormat,
): WrittenNumber => {
  const n = Math.abs(number);

  if (!Number.isFinite(n)) return { n, fraction: "" };
  if (!numberFormat) {
    return { n, fraction: Number.isInteger(n) ? "" : getFraction(n) };
  }

  // The same rounding as in `formatNumber`, but always in plain digits with
  // a point: a language may use its own digits and separators
  const settings = { ...getSettings(numberFormat), useGrouping: false };
  const rounded = getFormatter("en", settings).format(n);

  return { n: Number(rounded), fraction: rounded.split(".")[1] ?? "" };
};
