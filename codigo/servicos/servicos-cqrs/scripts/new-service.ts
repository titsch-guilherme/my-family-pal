// CQRS service scaffolding from `_template-servico` (ADR-0033).
//
// Usage (from codigo/servicos/servicos-cqrs):
//   node scripts/new-service.ts <service-name> <slug>
//   e.g. node scripts/new-service.ts servico-saude health
//
// Copies the template to `<service-name>/` renaming packages (`@mfp/<service-name>-command|query`),
// the service name (logs, event `source`, tables) and the route slug (`/api/<slug>/v1/...`).
// Never overwrites files: an existing README.md is preserved; any other conflict aborts.

import { existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { basename, dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const TEMPLATE_NAME = '_template-servico';
const SKIP_DIRS = new Set(['node_modules', 'dist', 'coverage', '.vite']);
const TEXT_EXTENSIONS = new Set(['.ts', '.json', '.md', '.mjs']);

const fail = (message: string): never => {
  console.error(`error: ${message}`);
  process.exit(1);
};

const [name, slug, ...rest] = process.argv.slice(2);
if (!name || !slug || rest.length > 0) {
  fail('usage: node scripts/new-service.ts <service-name> <slug>   (e.g. servico-saude health)');
}
const serviceName = name as string;
const serviceSlug = slug as string;

if (!/^[a-z][a-z0-9]*(-[a-z0-9]+)*$/.test(serviceName) || serviceName === 'template-servico') {
  fail(`invalid service name: "${serviceName}" (use kebab-case, e.g. servico-saude)`);
}
if (!/^[a-z][a-z0-9]*$/.test(serviceSlug) || serviceSlug === 'template') {
  fail(`invalid slug: "${serviceSlug}" (lowercase letters and digits, e.g. health)`);
}

const source = join(root, TEMPLATE_NAME);
const target = join(root, serviceName);

const listFiles = (dir: string): string[] =>
  readdirSync(dir).flatMap((entry) => {
    if (SKIP_DIRS.has(entry)) return [];
    const full = join(dir, entry);
    return statSync(full).isDirectory() ? listFiles(full) : [full];
  });

/** `template-servico` (without a leading `_`) -> name; route, event and constant slug -> slug. */
const rewrite = (text: string): string =>
  text
    .replace(/(?<![_\w])template-servico/g, serviceName)
    .replace(/TEMPLATE-SERVICO/g, serviceName.toUpperCase())
    .replace(/SERVICE_SLUG = 'template'/g, `SERVICE_SLUG = '${serviceSlug}'`)
    .replace(/\/api\/template\//g, `/api/${serviceSlug}/`)
    .replace(/\bmfp\.template\b/g, `mfp.${serviceSlug}`);

// The template root README describes the template; the new service gets its own README (below).
const files = listFiles(source).filter((file) => file !== join(source, 'README.md'));

// Pre-check: nothing is written if there is a conflict (an existing README.md is preserved).
const conflicts = files
  .map((file) => join(target, relative(source, file)))
  .filter((dest) => existsSync(dest) && basename(dest) !== 'README.md');
if (conflicts.length > 0) {
  const shown = conflicts.slice(0, 5).map((file) => relative(root, file));
  fail(
    `target already contains ${conflicts.length} template files (nothing was changed), e.g.:\n  ${shown.join('\n  ')}`,
  );
}

let created = 0;
let kept = 0;
for (const file of files) {
  const dest = join(target, relative(source, file));
  if (existsSync(dest)) {
    kept += 1; // somente README.md chega aqui
    continue;
  }
  mkdirSync(dirname(dest), { recursive: true });
  const extension = file.slice(file.lastIndexOf('.'));
  if (TEXT_EXTENSIONS.has(extension)) writeFileSync(dest, rewrite(readFileSync(file, 'utf8')));
  else writeFileSync(dest, readFileSync(file));
  created += 1;
}

const readme = join(target, 'README.md');
if (!existsSync(readme)) {
  writeFileSync(
    readme,
    `---
id: CODIGO-SERVICOS-SERVICOS-CQRS-${serviceName.toUpperCase()}
status: rascunho
deriva_de: [04-componentes/servicos-cqrs/${serviceName}, 03-arquitetura/02-por-componente/servicos-cqrs, ADR-0033]
afeta: [${serviceName}]
atualizado: ${new Date().toISOString().slice(0, 10)}
---

# ${serviceName}

Criado de \`_template-servico\` por \`node scripts/new-service.ts ${serviceName} ${serviceSlug}\`. Rotas: \`/api/${serviceSlug}/v1/commands/<Command>\` e \`/api/${serviceSlug}/v1/queries/<Query>\`.

- [\`command-side\`](command-side/README.md) (\`@mfp/${serviceName}-command\`) e [\`query-side\`](query-side/README.md) (\`@mfp/${serviceName}-query\`).
- Estrutura, regras e comandos: [\`_template-servico\`](../_template-servico/README.md).
- Ficha: [\`04-componentes/servicos-cqrs/${serviceName}\`](../../../../04-componentes/servicos-cqrs/${serviceName}/README.md).
`,
  );
}

console.log(`Service "${serviceName}" (slug "${serviceSlug}") created in ${relative(process.cwd(), target) || target}`);
console.log(`  ${created} files created, ${kept} preserved (existing README.md).`);
console.log('Next steps (in codigo/):');
console.log('  pnpm install');
console.log(`  pnpm --filter @mfp/${serviceName}-command --filter @mfp/${serviceName}-query test`);
console.log(`  pnpm --filter @mfp/${serviceName}-command dev   # servidor local em :3000`);
console.log('Then: replace the sample domain ("Item") with the service one and publish the schemas in codigo/contratos.');
