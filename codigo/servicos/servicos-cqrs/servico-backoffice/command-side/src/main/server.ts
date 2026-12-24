import { buildApp } from './app.ts';
import { loadConfig } from './config.ts';
import { createLocalContainer } from './local.ts';

// Local run: `node --watch src/main/server.ts`. Commands on PORT and queries on PORT + 1, over the same memory.
const config = loadConfig(process.env);
const container = await createLocalContainer(config);

await buildApp(container, 'command').listen({ host: '127.0.0.1', port: config.port });
await buildApp(container, 'query').listen({ host: '127.0.0.1', port: config.port + 1 });
