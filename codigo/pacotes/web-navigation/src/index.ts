export { MODULE_IDS, MODULE_MOUNTS, PUBLIC_MOUNTS, isModuleId, ownerOf, type ModuleId } from './modules.ts';
export { routes, ROUTE_TEMPLATES, toRouteTemplate } from './routes.ts';
export {
  DEFAULT_BASE_PATH,
  normalizeBasePath,
  parseDeepLink,
  stripBasePath,
  withBasePath,
  type DeepLinkOptions,
} from './base-path.ts';
export { arrangeNavItems, MAX_PRIMARY_DESTINATIONS, type NavAccent, type NavIcon, type NavItem } from './nav-item.ts';
export {
  DEFAULT_SITE_LOCALE,
  LANGUAGE_COOKIE,
  LOCALE_PREFIX,
  RESERVED_PREFIXES,
  SITE_LOCALES,
  hasLocalePrefix,
  isReservedPath,
  isSiteLocale,
  localeFromPath,
  localizePath,
  preferredLocale,
  unlocalizePath,
  webAppEntry,
  type SiteLocale,
  legalHref,
  type LegalPage,
  uiLocale,
  tr,
  localized,
} from './site-locale.ts';
