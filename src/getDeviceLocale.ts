import { getLocales } from "react-native-localize";

/** Returns the first locale from the device settings, for example `pt-BR`. */
export const getDeviceLocale = (): string => getLocales()[0]?.languageTag ?? "";
