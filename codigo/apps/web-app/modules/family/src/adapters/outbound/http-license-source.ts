// License lists published by each build of the web-app (ADR-0066 item 5): the shell's next to its index and each
// remote's next to its mf-manifest.json. A remote without the file (older deploy) only stops contributing.

import { mergeLicenses, type LicenseEntry, type LicenseSource } from '../../domain/about.ts';

export const LICENSES_FILE = 'third-party-licenses.json';

interface LicenseFile {
  readonly packages: ReadonlyArray<LicenseEntry>;
}

/** URLs of the lists: the shell's under the base path and one per remote manifest of config.json. */
export const licenseListUrls = (basePath: string, remotes: Readonly<Record<string, string>>): string[] => [
  `${basePath}${LICENSES_FILE}`,
  ...Object.values(remotes).map((manifest) => manifest.replace(/[^/]*$/, LICENSES_FILE)),
];

export function createHttpLicenseSource(urls: ReadonlyArray<string>, fetchImpl: typeof fetch = globalThis.fetch.bind(globalThis)): LicenseSource {
  return {
    async list() {
      const results = await Promise.allSettled(
        urls.map(async (url) => {
          const response = await fetchImpl(url, { credentials: 'omit' });
          if (!response.ok) throw new Error(`${url}: ${response.status}`);
          return ((await response.json()) as LicenseFile).packages;
        }),
      );
      const lists = results.flatMap((r) => (r.status === 'fulfilled' ? [r.value] : []));
      if (!lists.length) throw new Error('No license list could be loaded.');
      return mergeLicenses(lists);
    },
  };
}
