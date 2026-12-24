import { buildApp } from './app.ts';
import { loadConfig } from './config.ts';
import { createLocalParts } from './local.ts';

// Local run: `node --watch src/main/server.ts`, with the management API at API_BASE_URL.
const config = loadConfig(process.env);

await buildApp(config, createLocalParts(config)).listen({ host: '127.0.0.1', port: config.port });
