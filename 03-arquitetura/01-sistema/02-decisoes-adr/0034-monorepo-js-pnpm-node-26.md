---
id: ADR-0034
status: aprovado
deriva_de: [98-prompt/2026-12-07-003-apps-arch.md (itens 3, 4 e 6 do pedido), ADR-0016, ADR-0030, ADR-0008, ADR-0009, 02-requisitos-nao-funcionais/01-sistema/manutenibilidade]
afeta: [web-app, web-admin-app, landing-page, servicos-cqrs, api-agente, codigo, codigo/contratos, codigo/pacotes, codigo/infra, 07-devops/ci-cd]
atualizado: 2026-12-20
aprovado_em: 2026-12-20   # aprovação em lote do responsável (revisão de pendências do open-items, 19:24 UTC)
---

# ADR-0034 — Monorepo JS/TS: pnpm workspaces em `codigo/`, Node 26.14.0 fixado, TypeScript 7, Vitest, versões exatas

Relação: **complementa** o [ADR-0016](0016-linguagem-e-runtime-do-back-end.md) (fixa a versão do Node e define o workspace que ele deixou "a definir") e o [ADR-0030](0030-codigo-em-pasta-raiz-codigo.md) (organiza o que é JS/TS dentro de `codigo/`). Usado por [ADR-0032](0032-frontends-web-react-hexagonal-e-microfrontends.md) e [ADR-0033](0033-microsservicos-fastify-hexagonal.md).

## Contexto

- Frontends web, serviços CQRS, `api-agente`, contratos, pacotes compartilhados e IaC (CDK em TypeScript, ADR-0008) são TypeScript e vivem em `codigo/` (ADR-0030). Eles compartilham tipos de contrato (`@mfp/contracts`), kits técnicos (`@mfp/service-kit`, `@mfp/web-*`) e o design system web (`@mfp/ui`; `@mfp/design-tokens` quando o gerador do ADR-0025 existir).
- O responsável fixou **Node v26.14.0** para React e microsserviços (iteração 06).
- Microfrontends exigem que shell e remotes usem **as mesmas versões** das bibliotecas compartilhadas como singleton (ADR-0032).
- A base do workspace já existe: `codigo/package.json` (`packageManager: pnpm@12.26.0`, `engines.node: 26.14.0`), `codigo/pnpm-workspace.yaml`, `codigo/tsconfig.base.json` e `codigo/.nvmrc`.

## Decisão

### 1. pnpm workspaces em `codigo/`

- **pnpm 12** (12.26.0, fixado em `packageManager`), raiz do workspace em `codigo/`. Pacotes do workspace (`codigo/pnpm-workspace.yaml`): `contratos`, `pacotes/*`, `apps/web-app/shell`, `apps/web-app/modules/*`, `apps/web-admin-app`, `apps/landing-page`, `servicos/api-agente`, `servicos/servicos-cqrs/*/command-side`, `servicos/servicos-cqrs/*/query-side` (inclui o `_template-servico`, que é verificado no CI como qualquer serviço).
- Nomes de pacote no escopo `@mfp/` (ex.: `@mfp/web-app-family`, `@mfp/service-kit`). Dependências internas por `workspace:*`.
- O `node_modules` estrito do pnpm impede importar pacote não declarado: a regra "módulo de domínio não depende de outro módulo de domínio" vira erro de resolução se a dependência não estiver no `package.json` (e uma verificação de CI barra a declaração).
- **Android e iOS ficam fora do workspace JS**: usam Gradle (version catalog) e SwiftPM (`Package.resolved`), com suas próprias travas de versão (ADR-0031).

### 2. Node 26.14.0 fixado

- Uma versão em todo o ciclo de desenvolvimento e CI: `codigo/.nvmrc` e `codigo/.node-version` (`26.14.0`) e `engines.node` (`26.14.0`, com verificação estrita de engine: `engine-strict=true` em `codigo/.npmrc`). O CI lê o `.nvmrc`.
- Em produção na Lambda, o runtime é `nodejs26.x` (patch gerenciado pela AWS) ou imagem de container com 26.14.0 exato — ver [ADR-0033](0033-microsservicos-fastify-hexagonal.md#8-runtime-node-26-na-lambda).
- O Node 26 não traz mais o Corepack: o pnpm é instalado no CI por ação/instalador com versão fixa; o campo `packageManager` continua sendo a fonte da versão.

### 3. TypeScript 7.0.2 e pacotes source-first

- **TypeScript 7.0.2** (compilador nativo) só para **typecheck** (`noEmit` na base). Opções da base que restringem a sintaxe ao que pode ser apagado: `erasableSyntaxOnly`, `verbatimModuleSyntax`, `isolatedModules` (sem `enum`, sem *parameter properties*, sem `namespace`).
- **Source-first:** pacotes internos têm `"type": "module"` e `exports` apontando para `./src/index.ts`, sem etapa de build. Quem executa no Node (contratos, pacotes, serviços) usa **type stripping** nativo do Node 26 e imports relativos com extensão `.ts`. Frontends são transpilados pelo bundler (swc no webpack, Vite).
- Artefatos de deploy dos serviços são **bundles** (o Node não remove tipos dentro de `node_modules`); em desenvolvimento, os links simbólicos do pnpm resolvem para fora de `node_modules` e o type stripping funciona.

### 4. Testes e scripts

- **Vitest 5.1.2** em todos os pacotes JS/TS (Testing Library nos frontends, `app.inject()` nos serviços).
- Scripts da raiz (`codigo/package.json`): `pnpm build|typecheck|test|lint` = `pnpm -r --if-present run <script>`; o CI roda por pacote afetado (filtros do pnpm por caminho alterado).
- **`lint` = checagem de arquitetura**, não ESLint: o TypeScript 7 nativo ainda não expõe a API JS usada pelo typescript-eslint (ver Consequências). Nos frontends o script `lint` roda o teste Vitest de arquitetura (`tests/architecture.test.ts`); nos serviços o teste de arquitetura faz parte de `pnpm test`. Lint de estilo/formatação fica pendente até haver ferramenta compatível com o TS 7.

### 5. Versões exatas e lockfile único

- Toda dependência é declarada com **versão exata** (`save-exact=true` em `codigo/.npmrc`), sem `^`/`~`, em todos os `package.json`. Exceção deliberada: `peerDependencies` dos pacotes internos (ex.: `react: ^19.3.1`), que só expressam compatibilidade.
- Segurança da instalação (pnpm 12, `codigo/pnpm-workspace.yaml`): scripts de instalação bloqueados por padrão; `allowBuilds` lista explicitamente o que pode rodar (`@swc/core` e `esbuild` com `false`: o binário nativo vem por dependência opcional). Versões mais novas que a idade mínima de publicação do pnpm entram só por `minimumReleaseAgeExclude` com versão fixa (hoje `webpack-cli@7.3.2` e `webpack-dev-server@6.2.0`), a remover quando passarem da idade mínima.
- **Um único lockfile** (`codigo/pnpm-lock.yaml`), versionado e usado com instalação congelada no CI (`--frozen-lockfile`). É o que garante as mesmas versões de React, React Router, TanStack Query e pacotes `@mfp/*` no shell e nos remotes (ADR-0032).
- Política de atualização: ver [`manutenibilidade`](../../../02-requisitos-nao-funcionais/01-sistema/manutenibilidade/README.md) (RNF-MANUT-012) — atualização automatizada em PRs agrupados, CI verde obrigatório; patch de segurança em até 14 dias (RNF-MANUT-007); troca de **major** de Node, React, TypeScript, Fastify, webpack/Vite ou do pnpm exige revisão deste ADR (ou novo ADR).

## Alternativas consideradas

| Opção | Prós | Contras | Motivo |
|---|---|---|---|
| **npm workspaces** | Sem ferramenta extra | Hoisting permite importar dependências não declaradas; instalação mais lenta; menos filtros | pnpm escolhido pelo `node_modules` estrito e pelos filtros por pacote |
| **Yarn (Berry, PnP)** | Estrito, rápido | PnP exige ajustes em ferramentas (webpack, Vite, CDK); menos comum | Descartado |
| **Bun** como gerenciador/runtime | Muito rápido | Runtime diferente do Node da Lambda; compatibilidade parcial | Descartado (Node 26 é o runtime alvo) |
| **Nx / Turborepo** sobre o pnpm | Cache de build/teste, grafo de afetados | Mais uma ferramenta e configuração | Adiado: adotar se o CI ficar lento; compatível com esta decisão |
| **Repositórios separados** | Isolamento | Contratos e versões singleton divergem; contra ADR-0030 | Descartado |
| **Pacotes internos com build (`dist/`)** | Funciona em qualquer runtime | Etapa de build e *watch* para cada pacote; mapas de fonte | Source-first é suficiente com Node 26 e bundlers |
| **Faixas de versão (`^`)** | Atualização automática | Shell e remotes podem resolver versões diferentes; builds não reprodutíveis | Versões exatas + lockfile único |
| **Node 24 (LTS de manutenção)** | Runtime Lambda maduro | Pedido do responsável é 26.14.0; 24 sai de suporte antes (abril/2028) | Node 26 |

## Consequências

- (+) Um comando instala e verifica todo o JS/TS; versões idênticas em todo o monorepo; builds reprodutíveis.
- (+) Sem etapa de build nos pacotes internos: mudança em `@mfp/contracts` é vista imediatamente por serviços e frontends.
- (−) Toda mudança de dependência altera o lockfile único: conflitos de merge no lockfile são esperados (resolver regenerando).
- (−) TypeScript 7 é recente: ferramentas que usam a API programática do compilador não o suportam. **Confirmado na fundação:** o typescript-eslint não roda com o TS 7 nativo; por isso as regras de dependência são testes Vitest que varrem imports (três cópias hoje: `apps/web-app/tooling`, `apps/web-admin-app/tooling`, `apps/landing-page/scripts`, além dos testes dos serviços — dívida: extrair um núcleo comum) e não há lint de estilo.
- (−) `erasableSyntaxOnly` exclui bibliotecas/estilos que dependem de `enum` e decorators com metadados no código próprio.
- `07-devops`: jobs de CI por caminho em `codigo/**`, instalação congelada e cache do store do pnpm ([`07-devops/README.md`](../../../07-devops/README.md)).

## Perguntas em aberto

1. Ferramenta de atualização automática: Renovate (agrupamento por ecossistema, inclui Gradle e SwiftPM) ou Dependabot?
2. Adotar Turborepo/Nx agora ou só quando o CI passar de um limite (ex.: 10 min por PR)?
3. A IaC (`codigo/infra`, CDK) entra no mesmo workspace pnpm (hoje não está listada em `pnpm-workspace.yaml`)?
