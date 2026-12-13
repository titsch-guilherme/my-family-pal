import { buildApp } from './app.ts';
import { loadConfig } from './config.ts';
import { createContainer } from './container.ts';

// Local run: `node --watch src/main/server.ts` (Node 26 strips the types on its own).
// In-memory adapters by default; authentication through the `x-dev-actor` header (only outside prod).
// In memory the query-side does not receive events from the command-side (separate processes); to exercise
// queries with data, use the tests or point STORE=dynamodb to a populated read table.
const config = loadConfig(process.env);
const app = buildApp(await createContainer(config));

await app.listen({ host: '127.0.0.1', port: config.port });
