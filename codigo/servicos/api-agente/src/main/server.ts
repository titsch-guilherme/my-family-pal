import { buildApp } from './app.ts';
import { loadConfig } from './config.ts';
import { createLocalContainer } from './local.ts';

// Local run (pnpm local:up): in-memory adapters and the identity of the local edge. The AWS entry point is runtime.ts.
const config = loadConfig(process.env);
const app = buildApp(await createLocalContainer(config));

await app.listen({ host: '127.0.0.1', port: config.port });
