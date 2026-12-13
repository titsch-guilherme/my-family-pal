import { buildApp } from './app.ts';
import { loadConfig } from './config.ts';
import { createContainer } from './container.ts';

// Local run: `node --watch src/main/server.ts` (Node 26 strips the types on its own).
// In-memory table and mailer by default (the confirmation email is not sent locally; the tests read the memory mailer).
const config = loadConfig(process.env);
const app = buildApp(await createContainer(config));

await app.listen({ host: '127.0.0.1', port: config.port });
