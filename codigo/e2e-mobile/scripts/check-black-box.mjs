#!/usr/bin/env node
// Fails when an E2E journey stops being a black box (ADR-0066, estratégia de testes §2.7, rule 1): no mock variant, no
// `mfp.*` launch argument, no network interception, no forged identity, no simulated adapter, no fixed credential.
// Usage: node scripts/check-black-box.mjs [folder ...]   (default: the black-box journeys, subflows and scripts)
// Same rules as codigo/e2e-web/scripts/check-black-box.mjs. While the migration lasts (ADR-0066, Transição), the old
// per-screen flows of the mock variant are listed in LEGACY, file by file, and skipped. LEGACY is a debt that only
// shrinks: with `--base <git ref>` (the CI passes the base of the pull request) an entry that the base does not have
// fails, and an entry whose file is gone fails too. A flow outside LEGACY has to sign in with the test account.
import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = resolve(dirname(fileURLToPath(import.meta.url)), '..');
/**
 * Mock-variant flows that still exist, one file per line: the old per-screen flows and the Início ones (PR 211, to be
 * replaced by native tests with simulated data). Never add to it: a new flow is a real journey or a native test.
 */
export const LEGACY = [
  'flows/compartilhado-tablet/nav-tela-larga-horizontal.yaml',
  'flows/compartilhado-tablet/nav-tela-larga.yaml',
  'flows/compartilhado/dados-atualizado.yaml',
  'flows/compartilhado/dados-guardado.yaml',
  'flows/compartilhado/dados-sem-conexao-ios.yaml',
  'flows/compartilhado/dados-sem-conexao.yaml',
  'flows/compartilhado/nav-barra.yaml',
  'flows/compartilhado/nav-dependente.yaml',
  'flows/compartilhado/nav-mais-personalizar.yaml',
  'flows/compartilhado/nav-personalizar.yaml',
  'flows/compartilhado/nav-secoes.yaml',
  'flows/compartilhado/nav-selo.yaml',
  'flows/compartilhado/nav-tela-interna.yaml',
  'flows/identidade-e-familia/aceitar-convite-fluxo.yaml',
  'flows/identidade-e-familia/aceitar-convite.yaml',
  'flows/identidade-e-familia/adicionar-dependente.yaml',
  'flows/identidade-e-familia/adicionar-membro.yaml',
  'flows/identidade-e-familia/compartilhar-convite.yaml',
  'flows/identidade-e-familia/convite-indisponivel.yaml',
  'flows/identidade-e-familia/criar-familia.yaml',
  'flows/identidade-e-familia/dependente.yaml',
  'flows/identidade-e-familia/excluir-conta.yaml',
  'flows/identidade-e-familia/familia-admin.yaml',
  'flows/identidade-e-familia/familia-renomear.yaml',
  'flows/identidade-e-familia/login.yaml',
  'flows/identidade-e-familia/membro-adulto.yaml',
  'flows/identidade-e-familia/pendente-cancelar.yaml',
  'flows/identidade-e-familia/pendente-corrigir-nome.yaml',
  'flows/identidade-e-familia/pendente-expirado.yaml',
  'flows/identidade-e-familia/pendente-valido.yaml',
  'flows/identidade-e-familia/perfil-proprio.yaml',
  'flows/identidade-e-familia/promover-admin.yaml',
  'flows/identidade-e-familia/remover-membro.yaml',
  'flows/identidade-e-familia/sair-conta.yaml',
  'flows/identidade-e-familia/termos.yaml',
  'flows/inicio/atalho-001-sem.yaml',
  'flows/inicio/atalho-002-escolher.yaml',
  'flows/inicio/passos-001-quatro.yaml',
  'flows/inicio/passos-002-feito.yaml',
  'flows/inicio/passos-002-todos.yaml',
  'flows/inicio/passos-003-dispensar.yaml',
  'flows/inicio/resumo-001-avatar.yaml',
  'flows/inicio/resumo-001-manha.yaml',
  'flows/inicio/resumo-001-noite.yaml',
  'flows/inicio/resumo-001-tarde.yaml',
  'flows/inicio/resumo-002-nada.yaml',
  'flows/inicio/resumo-002-pilha.yaml',
  'flows/inicio/resumo-002-resolver.yaml',
  'flows/inicio/resumo-003-jantar.yaml',
  'flows/inicio/resumo-003-lanche.yaml',
  'flows/inicio/resumo-003-sem-cardapio.yaml',
  'flows/inicio/resumo-004-sem-plano.yaml',
  'flows/inicio/resumo-004-treino.yaml',
  'flows/inicio/resumo-005-assistente.yaml',
  'flows/inicio/resumo-007-erro.yaml',
  'flows/saude-e-exercicios/01-montar-plano.yaml',
  'flows/saude-e-exercicios/02-fazer-treino-guiado.yaml',
  'flows/saude-e-exercicios/fazer-treino-guiado.yaml',
  'flows/saude-e-exercicios/segundo-plano-ios.yaml',
  'flows/saude-e-exercicios/segundo-plano.yaml',
  'subflows/abrir-convite.yaml',
  'subflows/abrir-familia.yaml',
  'subflows/abrir-inicio.yaml',
  'subflows/abrir-treinos.yaml',
  'subflows/entrar.yaml',
];
/** The subflows that sign in for real (RF-IDF-TESTE-002): every flow outside LEGACY goes through one of them. */
export const REAL_SIGN_IN = /subflows\/entrar-conta-de-teste(-no-safari)?\.yaml/;
const legacy = (file) => LEGACY.includes(relative(HERE, file));

/** A flow (not a subflow) that never calls the real sign-in is not a journey: it depends on a session someone forged. */
export const entersForReal = (text) => REAL_SIGN_IN.test(text);

/** The quoted entries of `export const LEGACY = [...]` in the source of this script at another revision. */
export const legacyOf = (source) => {
  const list = /export const LEGACY = \[([\s\S]*?)\];/.exec(source);
  return list ? [...list[1].matchAll(/'([^']+)'/g)].map((m) => m[1]) : [];
};

/** Entries that the base does not cover. A base still listing folders (before the file-by-file list) covers nothing new. */
export const grown = (head, base) => head.filter((entry) => !base.includes(entry));

export const FORBIDDEN = [
  [/\bpage\.route\s*\(|\bcontext\.route\s*\(|\brouteFromHAR\s*\(|\.route\s*\(\s*['"`*]/, 'network interception (page.route, context.route, HAR)'],
  [/x-dev-actor/i, 'forged identity header (x-dev-actor)'],
  [/\bmfp\.(persona|link|[a-z]+)\s*:/, 'launch argument mfp.* (simulated adapters)'],
  [/com\.myfamilypal\.app\.mock|MyFamilyPalMock|installMockDebug|\bvariante\s+mock\b/i, 'mock variant of the app'],
  [/dev\.fakeAdapters|\bFake[A-Z]\w+|InMemorySessionProvider|createDevSessionProvider/, 'simulated adapter'],
  [/addInitScript\s*\(|\bsetExtraHTTPHeaders\s*\(/, 'page tampering (init script or extra headers)'],
  [/localhost|127\.0\.0\.1/, 'local target (E2E runs against the deployed dev environment)'],
  [/MFP_E2E_TEST_KEY\s*[=:]\s*['"][^'"$]+['"]/, 'test key written in a file'],
  [/password\s*[=:]\s*['"][^'"$]{12,}['"]/i, 'fixed password (the password is drawn at each run)'],
];

const walk = (dir) =>
  readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (name === 'node_modules' || name === 'test-results') return [];
    return statSync(path).isDirectory() ? walk(path) : /\.(mjs|js|ts|yaml|yml)$/.test(name) ? [path] : [];
  });

/** Violations of one file: `{ line, rule, text }`. A line ending in `black-box-ok: <reason>` is accepted. */
export const check = (text) =>
  text.split(/\r?\n/).flatMap((line, index) =>
    /black-box-ok: \S/.test(line)
      ? []
      : FORBIDDEN.filter(([pattern]) => pattern.test(line)).map(([, rule]) => ({ line: index + 1, rule, text: line.trim() })),
  );

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  const at = args.indexOf('--base');
  const base = at >= 0 ? args.splice(at, 2)[1] : undefined;
  const folders = args.length ? args.map((p) => resolve(p)) : [join(HERE, 'flows'), join(HERE, 'subflows'), join(HERE, 'scripts')];
  let failures = 0;
  let files = 0;
  for (const entry of LEGACY) {
    if (!existsSync(join(HERE, entry))) {
      failures += 1;
      console.error(`LEGACY: ${entry} no longer exists; take it off the list`);
    }
  }
  if (base) {
    const self = relative(execFileSync('git', ['rev-parse', '--show-toplevel'], { cwd: HERE, encoding: 'utf8' }).trim(), fileURLToPath(import.meta.url));
    const before = legacyOf(execFileSync('git', ['show', `${base}:${self}`], { cwd: HERE, encoding: 'utf8' }));
    // The first file-by-file list replaces folders, so there is nothing to compare with while the base lists folders.
    const comparable = before.length > 0 && before.every((entry) => /\.ya?ml$/.test(entry));
    for (const entry of comparable ? grown(LEGACY, before) : []) {
      failures += 1;
      console.error(`LEGACY: ${entry} is new on the list; the list only shrinks (ADR-0066)`);
    }
  }
  for (const folder of folders) {
    for (const file of walk(folder)) {
      if (legacy(file) || file === fileURLToPath(import.meta.url) || /\.test\.mjs$/.test(file)) continue;
      files += 1;
      if (relative(HERE, file).startsWith('flows/') && !entersForReal(readFileSync(file, 'utf8'))) {
        failures += 1;
        console.error(`${relative(process.cwd(), file)}: no real sign-in (subflows/entrar-conta-de-teste.yaml); a flow on simulated data is not E2E`);
      }
      for (const hit of check(readFileSync(file, 'utf8'))) {
        failures += 1;
        console.error(`${relative(process.cwd(), file)}:${hit.line}: ${hit.rule}\n    ${hit.text}`);
      }
    }
  }
  if (failures) {
    console.error(`\n${failures} black-box violation(s). E2E uses everything real (ADR-0066).`);
    process.exit(1);
  }
  console.log(`ok: ${files} file(s), black box`);
}
