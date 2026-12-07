// Adaptador Module Federation da porta RemoteLoader: registra os remotes do config.json em runtime
// (URLs de mf-manifest.json) — trocar a URL de um remote não exige rebuild do shell.

import { loadRemote, registerRemotes } from '@module-federation/enhanced/runtime';
import { isModuleId, type ModuleId } from '@mfp/web-navigation';
import { containerName, EXPOSED_MODULE } from './container-name.ts';
import type { RemoteLoader } from './remote-registry.ts';

export function createModuleFederationLoader(remotes: Readonly<Record<string, string>>): RemoteLoader {
  registerRemotes(
    Object.entries(remotes)
      .filter(([id]) => isModuleId(id))
      .map(([id, entry]) => ({ name: containerName(id), entry })),
  );
  return {
    async load(id: ModuleId) {
      const exported = await loadRemote<{ default?: unknown }>(`${containerName(id)}/${EXPOSED_MODULE}`);
      if (!exported) throw new Error(`loadRemote(${id}) não devolveu módulo`);
      return exported.default ?? exported;
    },
  };
}
