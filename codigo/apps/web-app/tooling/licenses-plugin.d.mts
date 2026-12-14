export interface LicenseItem {
  name: string;
  version: string;
  spdx: string;
  text: string;
  website?: string;
}
interface ModuleLike {
  resource?: string;
  rootModule?: ModuleLike;
  modules?: Iterable<ModuleLike>;
}
export declare const LICENSES_ASSET: 'third-party-licenses.json';
export declare function bundledAssets(listFile: string): LicenseItem[];
export declare const LICENSE_TEXTS_INDEX: string;
export declare function licenseTexts(indexFile?: string): Record<string, string>;
export declare function collectLicenses(
  modules: Iterable<ModuleLike>,
  options?: { exclude?: RegExp; extra?: LicenseItem[]; texts?: Readonly<Record<string, string>> },
): LicenseItem[];
export declare class LicensesPlugin {
  constructor(options?: { bundledAssetsFile?: string });
  apply(compiler: unknown): void;
}
