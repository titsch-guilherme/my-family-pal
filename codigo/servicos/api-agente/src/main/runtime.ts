import { buildApp } from './app.ts';
import { loadConfig } from './config.ts';
import { createContainer } from './container.ts';

// Entry point of the container that goes to AWS: AgentCore Runtime or Lambda with the Web Adapter (ADR-0007).
const config = loadConfig(process.env);
const app = buildApp(await createContainer(config));

process.once('SIGTERM', () => void app.close());
await app.listen({ host: '0.0.0.0', port: config.port });
