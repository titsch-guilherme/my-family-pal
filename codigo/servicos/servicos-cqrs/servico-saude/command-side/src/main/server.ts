import { buildApp } from './app.ts';
import { loadConfig } from './config.ts';
import { createContainer } from './container.ts';

// Execução local: `node --watch src/main/server.ts` (Node 26 remove os tipos sozinho).
// Adaptadores em memória por padrão; autenticação por header `x-dev-actor` (só fora de prod).
const config = loadConfig(process.env);
const app = buildApp(await createContainer(config));

await app.listen({ host: '127.0.0.1', port: config.port });
