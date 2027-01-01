// Constantes do web-app compartilhadas pela config de webpack, pelo shell e pela checagem de arquitetura.
// Os ids de módulo canônicos estão em @mfp/web-navigation (MODULE_IDS); a checagem de arquitetura
// garante que esta tabela, as pastas em modules/ e MODULE_IDS coincidem.

export const BASE_PATH = '/app/';
/**
 * Dev ports move together by `MFP_WEB_PORT_OFFSET` (e.g. 400: shell 3400, remotes 3501-3510), so a second worktree can
 * run the web-app while another one holds the default ports. The shell rewrites the remote URLs of config.json to match.
 */
export const DEV_PORT_OFFSET = Number(globalThis.process?.env?.MFP_WEB_PORT_OFFSET ?? 0) || 0;
export const SHELL_DEV_PORT = 3000 + DEV_PORT_OFFSET;

/** id do módulo → porta do dev server do remote. */
export const REMOTE_DEV_PORTS = Object.freeze(
  Object.fromEntries(
    Object.entries({ account: 3101, family: 3102, home: 3103, foods: 3104, recipes: 3105, menu: 3106, workouts: 3107, goals: 3108, assistant: 3109, onboarding: 3110, tasks: 3111, calendar: 3112 }).map(
      ([id, port]) => [id, port + DEV_PORT_OFFSET],
    ),
  ),
);

/** Nome do container Module Federation de um remote (identificador JS válido e único na página). */
export const containerName = (id) => `mfp_${id}`;

/** Único módulo exposto por remote; exporta `default: FeatureModule` (@mfp/web-navigation/react). */
export const EXPOSED_MODULE = './Module';

export const remoteBasePath = (id) => `${BASE_PATH}remotes/${id}/`;

/**
 * Compartilhados como singleton entre shell e remotes (uma instância por página).
 * Subcaminhos usados em runtime entram explicitamente (o MF não os cobre pela chave do pacote).
 */
export const SHARED_SINGLETONS = Object.freeze([
  'react',
  'react/jsx-runtime',
  'react/jsx-dev-runtime',
  'react-dom',
  'react-dom/client',
  'react-router',
  '@tanstack/react-query',
  '@mfp/contracts',
  '@mfp/ui',
  '@mfp/web-auth',
  '@mfp/web-auth/react',
  '@mfp/web-config',
  '@mfp/web-config/react',
  '@mfp/web-navigation',
  '@mfp/web-navigation/react',
  '@mfp/web-networking',
  '@mfp/web-networking/react',
  '@mfp/web-onboarding',
  '@mfp/web-runtime',
  '@mfp/web-runtime/react',
  '@mfp/web-telemetry',
  '@mfp/web-telemetry/react',
]);
