// Composition of About the app: the license source (HTTP lists of the builds, or a given one in tests) and the
// modules available in this version, from the remotes of config.json (RN-IDF-SOBRE-007).

import { useConfig, useFlag } from '@mfp/web-config/react';
import { DEFAULT_BASE_PATH } from '@mfp/web-navigation';
import { createContext, useContext, useMemo, type ReactNode } from 'react';
import { createFakeLicenseSource } from '../adapters/outbound/fake-license-source.ts';
import { createHttpLicenseSource, licenseListUrls } from '../adapters/outbound/http-license-source.ts';
import { createAboutUseCases, type AboutUseCases } from '../application/about-use-cases.ts';
import type { LicenseSource } from '../domain/about.ts';

export interface AboutDependencies {
  readonly useCases: AboutUseCases;
  /** Code modules available in this version (configured remotes plus the family module itself). */
  readonly modules: ReadonlySet<string>;
}

const AboutContext = createContext<AboutDependencies | null>(null);

export function AboutDependenciesProvider(props: { readonly source?: LicenseSource; readonly modules?: ReadonlyArray<string>; readonly children?: ReactNode }) {
  const outer = useContext(AboutContext);
  const config = useConfig();
  // Like the family gateway: `dev.fakeAdapters` (mock variant, ADR-0051) shows the sample list of the prototype.
  const useFake = useFlag('dev.fakeAdapters', false);
  const { source, modules } = props;
  // A provider nested in another one (the module mounts one per route tree) reuses the outer, as the tests set it.
  const value = useMemo<AboutDependencies>(
    () => !source && !modules && outer ? outer : ({
      useCases: createAboutUseCases(source ?? (useFake ? createFakeLicenseSource() : createHttpLicenseSource(licenseListUrls(DEFAULT_BASE_PATH, config.remotes)))),
      modules: new Set(['family', ...(modules ?? Object.keys(config.remotes))]),
    }),
    [outer, source, modules, config.remotes, useFake],
  );
  return <AboutContext.Provider value={value}>{props.children}</AboutContext.Provider>;
}

export function useAboutDependencies(): AboutDependencies {
  const value = useContext(AboutContext);
  if (!value) throw new Error('AboutDependenciesProvider ausente');
  return value;
}
