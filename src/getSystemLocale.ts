/** Returns the locale of the browser or of the system, for example `pt-BR`. */
export const getSystemLocale = (): string =>
  new Intl.DateTimeFormat().resolvedOptions().locale;
