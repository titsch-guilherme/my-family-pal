import { buildApp } from './app.ts';
import { loadConfig } from './config.ts';
import { createLocalContainer } from './local.ts';

// Local run: `node --watch src/main/server.ts` (Node 26 strips the types on its own).
// Local composition (main/local.ts, ADR-0067): in-memory adapters by default and the `x-dev-actor` header of the
// local edge. Never bundled into a Lambda.
// In memory the query-side does not receive events from the command-side (separate processes); to exercise
// queries with data, use the tests or point STORE=dynamodb to a populated read table.
const config = loadConfig(process.env);
const app = buildApp(await createLocalContainer(config));

await app.listen({ host: '127.0.0.1', port: config.port });
