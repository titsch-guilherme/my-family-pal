import { buildApp } from './app.ts';
import { loadConfig } from './config.ts';
import { createLocalContainer, withLocalDefaults } from './local.ts';

// Local run: `node --watch src/main/server.ts` (Node 26 strips the types on its own).
// Local composition (main/local.ts, ADR-0067): in-memory table and mailer by default (the confirmation email is not sent locally; the tests read the memory mailer).
const config = loadConfig(withLocalDefaults(process.env));
const app = buildApp(await createLocalContainer(config));

await app.listen({ host: '127.0.0.1', port: config.port });
