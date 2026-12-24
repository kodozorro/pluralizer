import { createPluralize } from "./createPluralize.js";
import { getSystemLocale } from "./getSystemLocale.js";

type Localize = typeof import("react-native-localize");
declare const require: (id: "react-native-localize") => Localize;

// On iOS `Intl` only knows the languages the app itself declares, so the phone
// is asked through react-native-localize. It is optional: Metro skips a module
// that is not installed if it is required inside `try`.
let localize: Localize | undefined;
try {
  localize = require("react-native-localize");
} catch {
  localize = undefined;
}

const getDeviceLocale = (): string =>
  localize?.getLocales()[0]?.languageTag ?? getSystemLocale();

export type { PluralizeOptions } from "./createPluralize.js";

export const pluralize = createPluralize(getDeviceLocale);

export default pluralize;
