// Module Federation adapter of the RemoteLoader port: registers the config.json remotes at runtime
// (mf-manifest.json URLs); changing a remote URL needs no shell rebuild.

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
      if (!exported) throw new Error(`loadRemote(${id}) returned no module`);
      return exported.default ?? exported;
    },
  };
}
