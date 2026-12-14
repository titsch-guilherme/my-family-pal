// Composition of About the app: the license source (HTTP lists of the builds, or a given one in tests) and the
// modules available in this version, from the remotes of config.json (RN-IDF-SOBRE-007).

import { useConfig } from '@mfp/web-config/react';
import { DEFAULT_BASE_PATH } from '@mfp/web-navigation';
import { createContext, useContext, useMemo, type ReactNode } from 'react';
import { createHttpLicenseSource, licenseListUrls } from '../adapters/outbound/http-license-source.ts';
import { createAboutUseCases, type AboutUseCases } from '../application/about-use-cases.ts';
import type { LicenseSource } from '../domain/about.ts';
import { useLocalAdapters } from './local-adapters.local.ts';

export interface AboutDependencies {
  readonly useCases: AboutUseCases;
  /** Code modules available in this version (configured remotes plus the family module itself). */
  readonly modules: ReadonlySet<string>;
}

const AboutContext = createContext<AboutDependencies | null>(null);

export function AboutDependenciesProvider(props: { readonly source?: LicenseSource; readonly modules?: ReadonlyArray<string>; readonly children?: ReactNode }) {
  const outer = useContext(AboutContext);
  const config = useConfig();
  // Like the family gateway: the local build with the fake adapters on shows the sample list of the prototype; the
  // release build swaps `local-adapters.local.ts` for its twin, so the sample list never ships (ADR-0067).
  const fakes = useLocalAdapters();
  const { source, modules } = props;
  // A provider nested in another one (the module mounts one per route tree) reuses the outer, as the tests set it.
  const value = useMemo<AboutDependencies>(
    () => !source && !modules && outer ? outer : ({
      useCases: createAboutUseCases(source ?? (fakes ? fakes.licenseSource() : createHttpLicenseSource(licenseListUrls(DEFAULT_BASE_PATH, config.remotes)))),
      modules: new Set(['family', ...(modules ?? Object.keys(config.remotes))]),
    }),
    [outer, source, modules, config.remotes, fakes],
  );
  return <AboutContext.Provider value={value}>{props.children}</AboutContext.Provider>;
}

export function useAboutDependencies(): AboutDependencies {
  const value = useContext(AboutContext);
  if (!value) throw new Error('AboutDependenciesProvider ausente');
  return value;
}
