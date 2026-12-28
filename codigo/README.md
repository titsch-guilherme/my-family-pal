---
id: CODIGO
status: rascunho
deriva_de: [ADR-0030, ADR-0031, ADR-0032, ADR-0033, ADR-0034, 03-arquitetura/01-sistema/09-modulos-e-camadas]
afeta: [codigo]
atualizado: 2026-12-24
---

# codigo

Monorepo de código e testes do My Family Pal ([ADR-0030](../03-arquitetura/01-sistema/02-decisoes-adr/0030-codigo-em-pasta-raiz-codigo.md)). A documentação vive nas pastas numeradas da raiz; aqui só há código, testes e READMEs técnicos curtos. Catálogo de módulos, regras de dependência e versões: [`03-arquitetura/01-sistema/09-modulos-e-camadas`](../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md).

## Estrutura

```
codigo/
├── package.json, pnpm-workspace.yaml, pnpm-lock.yaml   workspace pnpm (JS/TS) e lockfile único (ADR-0034)
├── tsconfig.base.json, .nvmrc, .node-version, .npmrc   TypeScript 7, Node 26.14.0, versões exatas, engine estrito
├── apps/
│   ├── app-android/        Gradle multi-módulo (fora do workspace pnpm): :app, core/<x>, feature/<x>
│   ├── app-ios/            SwiftPM (fora do workspace pnpm): Packages/Core, Packages/Features/<Nome>, project.yml (XcodeGen)
│   ├── web-app/            shell/ (@mfp/web-app-shell) + modules/<id>/ (@mfp/web-app-<id>) + tooling/ (config webpack, não é pacote)
│   ├── web-admin-app/      @mfp/web-admin-app (Vite)
│   └── landing-page/       @mfp/landing-page (Vite + pré-renderização)
├── pacotes/                bibliotecas compartilhadas (@mfp/web-*, @mfp/ui, @mfp/service-kit; design-tokens reservado)
├── contratos/              @mfp/contracts (núcleo comum em TS; schemas JSON por serviço a publicar)
├── servicos/
│   ├── servicos-cqrs/      _template-servico/, scripts/new-service.ts, servico-<nome>/ (a gerar)
│   ├── api-agente/         ainda sem código
│   ├── mcp-membros/        servidor MCP para membros liberados (ADR-0084)
│   └── mcp-backoffice/     servidor MCP do backoffice (ADR-0062)
├── infra/                  AWS CDK (ainda sem código; fora do workspace por enquanto)
├── ambiente-local/         ambiente local completo (só documentação por enquanto; ADR-0035)
├── e2e-mobile/             fluxos Maestro ponta a ponta dos apps Android e iOS (ADR-0044)
└── _template-componente/   modelo com src/ e tests/
```

| Pasta | Conteúdo | Leia |
|---|---|---|
| `apps/` | Os cinco clientes | [`apps/README.md`](apps/README.md) |
| `pacotes/` | Bibliotecas compartilhadas entre componentes (não implantáveis) | [`pacotes/README.md`](pacotes/README.md) |
| `contratos/` | Tipos e schemas de commands, queries e eventos; catálogo de flags em `contratos/flags/flags.yaml` (ADR-0013, a criar) | [`contratos/README.md`](contratos/README.md) |
| `servicos/` | `servicos-cqrs` (um serviço por domínio, gerado do template), `api-agente`, `mcp-membros` e `mcp-backoffice` | [`servicos/README.md`](servicos/README.md) |
| `infra/` | Infraestrutura como código (região primária `us-east-1`) | [`infra/README.md`](infra/README.md) |
| `ambiente-local/` | Como subir todo o sistema localmente para mudanças transversais sem depender do `dev` ([ADR-0035](../03-arquitetura/01-sistema/02-decisoes-adr/0035-ambiente-local-completo.md)) | [`ambiente-local/README.md`](ambiente-local/README.md) |
| `e2e-mobile/` | Fluxos [Maestro](https://docs.maestro.dev/) que percorrem os apps de verdade (variante `dev`, adaptadores simulados) e geram capturas e vídeos da auditoria de desenvolvimento ([ADR-0044](../03-arquitetura/01-sistema/02-decisoes-adr/0044-gate-de-auditoria-e-evidencias-moveis-automatizadas.md)) | [`e2e-mobile/README.md`](e2e-mobile/README.md) |
| `_template-componente/` | Modelo de pasta de componente com `src/` e `tests/` | — |

**Design system por plataforma:** web em `pacotes/ui-web` (`@mfp/ui`, importa `tokens.css` de `05-design`); Android em `apps/app-android/core/designsystem` (`:core:designsystem`); iOS no target `MFPDesignSystem` de `apps/app-ios/Packages/Core`. O gerador de tokens (Style Dictionary, ADR-0025) ainda não existe: ver [`05-design/design-system/plataformas.md`](../05-design/design-system/plataformas.md#0-consumo-dos-tokens-no-código-estado-atual).

## Como rodar tudo

| Escopo | Onde | Comandos |
|---|---|---|
| JS/TS (web, serviços, contratos, pacotes) | `codigo/`, Node 26.14.0 + pnpm 12.26.0 | `pnpm install` · `pnpm -r typecheck` · `pnpm -r test` · `pnpm -r lint` (checagens de arquitetura) · `pnpm -r build` |
| Um pacote | `codigo/` | `pnpm --filter <nome-do-pacote> <script>` (ex.: `pnpm --filter @mfp/web-app-shell dev`) |
| Android | `codigo/apps/app-android` | `./gradlew testDebugUnitTest testDevDebugUnitTest testMockDebugUnitTest testProdDebugUnitTest :core:common:test :core:config:test :core:contracts:test verifyArchitecture :app:assembleDevDebug` |
| iOS | `codigo/apps/app-ios` | `scripts/verify.sh` · `scripts/generate-project.sh` · `xcodebuild ... -scheme MyFamilyPal-Mock` (ou `-Dev`) |

**CI e PRs:** os workflows (`ci-<componente>.yml`, `deploy-dev.yml`, `deploy-prod.yml`) e os templates de PR por aplicação ficam em [`.github/`](../.github/) na raiz do repositório ([ADR-0036](../03-arquitetura/01-sistema/02-decisoes-adr/0036-workflows-github-templates-de-pr-e-testes-locais.md)). A CI roda só o que não depende de Mac nem de emulador/simulador; testes de dispositivo rodam localmente e a evidência é o relatório da auditoria de desenvolvimento, gerado pelo portão G0 antes do PR (ADR-0044). **Ambiente local completo:** [`ambiente-local/`](ambiente-local/README.md).

Comandos de cada componente: fichas em [`04-componentes`](../04-componentes/README.md); o que o CI roda: [`07-devops`](../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda).

Regras do workspace (ADR-0034): pacotes internos são *source-first* (`exports` → `./src/index.ts`, sem build); dependências com versão exata; um único `pnpm-lock.yaml`; scripts de instalação bloqueados salvo `allowBuilds`; `lint` = checagem de arquitetura (o typescript-eslint não suporta o TypeScript 7 nativo).

## Regra

Cada pasta de componente tem a ficha correspondente em `04-componentes/<componente>`. Código sem ficha, ou ficha sem código planejado, é inconsistência. Pacotes compartilhados (`pacotes/`, `contratos/`) não têm ficha: são documentados pelo ADR que os criou e pelo próprio README.

## Convenções

- Nomes de pastas, pacotes e identificadores em inglês são aceitos; documentação em português.
- Testes ficam junto ao código do componente, em `tests/` (Android/iOS: `src/test` e `Tests/` de cada módulo). Testes transversais e estratégia ficam em `06-qualidade`.
- Sem segredos no repositório.

## Como adicionar

- **Componente:** ficha em `04-componentes/<c>` (de `04-componentes/_template-componente`), arquitetura em `03-arquitetura/02-por-componente/<c>`, RNF em `02-requisitos-nao-funcionais/02-por-componente/<c>`; código copiando `codigo/_template-componente` ou a fundação do tipo de app mais próximo.
- **Microsserviço:** `node scripts/new-service.ts <servico-nome> <slug>` em `servicos/servicos-cqrs` (ver [`servicos/servicos-cqrs`](servicos/servicos-cqrs/README.md)).
- **Módulo de domínio** (Android, iOS, web-app, web-admin-app): receita de [`09-modulos-e-camadas` §6](../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md#6-receita-criar-um-novo-módulo-de-domínio).
- **Pacote compartilhado:** `pacotes/<nome>` com `package.json` (`@mfp/<nome>`, `"type": "module"`, `exports` para `src/`), README e linha em [`pacotes/README.md`](pacotes/README.md).
