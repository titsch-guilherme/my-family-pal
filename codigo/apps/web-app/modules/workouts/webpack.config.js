import { createRemoteConfig } from '../../tooling/create-config.mjs';

export default (_env, argv) => createRemoteConfig({ dir: import.meta.dirname, id: 'workouts', mode: argv.mode });
