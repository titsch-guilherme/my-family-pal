import { buildApp } from './app.ts';
import { loadConfig } from './config.ts';
import { createLocalContainer } from './local.ts';

// Execução local: `node --watch src/main/server.ts` (Node 26 remove os tipos sozinho).
// Local composition (main/local.ts, ADR-0067): in-memory adapters and the synthetic base catalog by default, and the
// `x-dev-actor` header of the local edge. Never in a Lambda.
const config = loadConfig(process.env);
const app = buildApp(await createLocalContainer(config));

await app.listen({ host: '127.0.0.1', port: config.port });
