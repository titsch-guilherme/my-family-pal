// Constantes do web-app compartilhadas pela config de webpack, pelo shell e pela checagem de arquitetura.
// Os ids de módulo canônicos estão em @mfp/web-navigation (MODULE_IDS); a checagem de arquitetura
// garante que esta tabela, as pastas em modules/ e MODULE_IDS coincidem.

export const BASE_PATH = '/app/';
export const SHELL_DEV_PORT = 3000;

/** id do módulo → porta do dev server do remote. */
export const REMOTE_DEV_PORTS = Object.freeze({
  account: 3101,
  family: 3102,
  home: 3103,
  foods: 3104,
  recipes: 3105,
  menu: 3106,
  workouts: 3107,
  goals: 3108,
  assistant: 3109,
});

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
  '@mfp/web-runtime',
  '@mfp/web-runtime/react',
  '@mfp/web-telemetry',
  '@mfp/web-telemetry/react',
]);
