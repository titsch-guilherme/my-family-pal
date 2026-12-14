// Use cases of About the app (RF-IDF-SOBRE-004): the screen reads the license lists only through the port.

import type { LicenseEntry, LicenseSource } from '../domain/about.ts';

export interface AboutUseCases {
  /** Third-party components of this web-app, merged from the builds and sorted by name. */
  readonly listLicenses: () => Promise<ReadonlyArray<LicenseEntry>>;
}

export const createAboutUseCases = (source: LicenseSource): AboutUseCases => ({
  listLicenses: () => source.list(),
});
