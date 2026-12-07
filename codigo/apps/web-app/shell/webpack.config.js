import { createShellConfig } from '../tooling/create-config.mjs';

export default (_env, argv) => createShellConfig({ dir: import.meta.dirname, mode: argv.mode });
