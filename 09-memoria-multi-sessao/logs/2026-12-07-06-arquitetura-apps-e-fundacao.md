---
id: MEM-LOG-2026-12-07-06
iteracao: 06
status: ativo
data: 2026-12-07
executado_por: Claude Code (Opus 5.5) como coordenador + sub-agentes por worktree
pedido: 98-prompt/2026-12-07-003-apps-arch.md
deriva_de: [98-prompt/2026-12-07-003-apps-arch.md, 03-arquitetura/01-sistema/02-decisoes-adr/0031-apps-mobile-multi-modulares.md, 03-arquitetura/01-sistema/02-decisoes-adr/0034-monorepo-js-pnpm-node-26.md]
afeta: [codigo, 03-arquitetura, 08-governanca, 09-memoria-multi-sessao]
atualizado: 2026-12-07
resumo: "Arquitetura modular dos apps, frontends, microsserviços e fundação de código"
---

# Iteração 06 — Arquitetura modular dos apps e fundação de código

## Pedido

Rever a arquitetura dos apps: (1) mobile multi-modular em módulos técnicos compartilhados e módulos de domínio, com Kotlin 2.5 + Compose + Coroutines (Android) e Swift 6.4.3 + SwiftUI + Swift Concurrency (iOS); (2) apps React com Node v26.14.0, React 19.3.1 e arquitetura hexagonal; (2.1) `web-app` em microfrontends com webpack; (3) microsserviços em Node 26.14.0 + Fastify 5.12.8, hexagonais; (4) template de microsserviço; (5) fundação de código de cada app frontend. Prompt bruto: [`98-prompt/2026-12-07-003-apps-arch.md`](../../98-prompt/2026-12-07-003-apps-arch.md). Ata: [`08-governanca/atas-e-decisoes/2026-12-07-iteracao-06.md`](../../08-governanca/atas-e-decisoes/2026-12-07-iteracao-06.md).

## O que foi feito

Cada sub-agente trabalhou em um worktree e uma branch próprios, integrados pelo coordenador em `feat/iteracao-06-arquitetura-apps` (commits de integração separados). O `git log` é a fonte do detalhe.

| Sub-agente (branch) | Entrega |
|---|---|
| Base do monorepo (commit direto na integração) | Workspace pnpm em `codigo/` (`package.json`, `pnpm-workspace.yaml`, `tsconfig.base.json`, `.nvmrc`, `.npmrc` com `save-exact` e `engine-strict`, `.gitignore`) e `@mfp/contracts` mínimo; registro do prompt |
| ADRs e sistema (`feat/it06-adrs-e-sistema`) | ADR-0031 a 0034; catálogo `03-arquitetura/01-sistema/09-modulos-e-camadas`; `RNF-MANUT-010` a `RNF-MANUT-013` e `RNF-COMPAT-007`/`008`; ajustes em `06-qualidade`, `07-devops`, observabilidade (pino) e frontends em S3/CloudFront |
| iOS (`feat/it06-app-ios`) | `app-ios`: pacotes SwiftPM (Core + 9 features), projeto XcodeGen (`project.yml`; `.xcodeproj` não versionado), tools-version 6.2, `.swift-version` 6.4.3 |
| Microsserviço (`feat/it06-template-microsservico`) | `@mfp/service-kit` e `_template-servico` (Fastify, Ajv/JSON Schema, esbuild, scaffolding `scripts/new-service.ts`) |
| Android (`feat/it06-app-android`) | `app-android`: Gradle 9.9.3, AGP 9.5.3, Kotlin 2.5.0, KSP 2.3.15, Hilt 2.61, Ktor 3.6.2, Navigation 3 1.2.2, compileSdk 37.1 / target 37 / minSdk 30; módulos `core` e `feature`; task `verifyArchitecture` |
| Web (`feat/it06-web-app-mf`) | `web-app` (shell + 9 remotes com webpack/Module Federation) e pacotes `@mfp/web-{networking,auth,navigation,telemetry,config,runtime}` e `@mfp/ui`; ajuste de `pnpm-workspace.yaml` ao pnpm 12 (`allowBuilds`, `minimumReleaseAgeExclude`) |
| Admin (`feat/it06-admin-e-landing`) | `web-admin-app`: Vite 8.4.1, monólito modular hexagonal (`users-families`, `catalog`, `assistant-monitoring`) |
| Landing (`feat/it06-landing-page`) | `landing-page`: Vite com pré-renderização própria (um HTML por rota) e fallback de convite |
| Revisão holística (`feat/it06-revisao-holistica`) | Revisão de consistência das pastas `00` a `07` e `codigo/README.md`; reconcilia os desvios listados abaixo |
| Governança e memória (`feat/it06-governanca-e-memoria`) | Este log, `RESUMO.md`, ata da iteração 06, PQ-148 a PQ-197 (PQ-189 a PQ-197 vindas da revisão holística), RISCO-021 a RISCO-026 |

Pastas tocadas: `codigo/` (apps, pacotes, serviços, contratos), `03-arquitetura`, `02-requisitos-nao-funcionais`, `06-qualidade`, `07-devops`, `08-governanca`, `09-memoria-multi-sessao`, `98-prompt`.

## Verificações reais

| Área | Resultado |
|---|---|
| Workspace JS/TS, validação combinada do coordenador após todos os merges | `pnpm install`, `pnpm -r typecheck`, `pnpm -r test` (**194 testes em 22 pacotes**), `pnpm -r lint` e `pnpm -r build`: todos com saída 0; lockfile único commitado (`bae0bdf`, ADR-0034) |
| Serviço (service-kit + template) | 18 + 20 + 18 testes verdes; bundles esbuild executam; servidor local responde |
| `web-app` | typecheck, 91 testes, checagem de arquitetura, build 10/10, carregamento real em Chrome headless |
| `web-admin-app` | 20 testes + 7 de arquitetura |
| `landing-page` | 27 testes + 8 de arquitetura; JS ~89 KB gzip |
| `app-android` | `assemble` dev e prod; **24 testes + `verifyArchitecture`** verdes; app executado no emulador |
| `app-ios` | `swift test` em todos os pacotes; `xcodebuild` Dev e Prod no simulador |

Não verificado: deploy, Lambda real (`nodejs26.x`), Cognito real, cold start, dispositivos físicos.

## Decisões

| Decisão | Quem decidiu | Onde está registrada |
|---|---|---|
| Mobile multi-modular (`core` + `feature`), Kotlin 2.5, Swift 6.4.3; React 19.3.1 e Node 26.14.0; `web-app` em microfrontends com webpack; Fastify 5.12.8 hexagonal; template de serviço; fundação de código dos apps | Responsável | `98-prompt/2026-12-07-003-apps-arch.md`; ata da iteração 06 (D-14 a D-20) |
| ADR-0031 a 0034 (estrutura modular, MF, Fastify em Lambda, monorepo pnpm) | Proposta dos agentes | ADR-0031 a 0034 (`proposto`) |
| 20 escolhas de implementação (Ajv, task `verifyArchitecture`, `IDEMP#<userId>#<key>`, check de arquitetura em Vitest, prévia de convite no cliente sem `Authorization`, XcodeGen etc.) | Proposta dos agentes (aguardam aprovação) | Ata da iteração 06, seção 2 |

## Perguntas em aberto

Consolidadas em `08-governanca/backlog/perguntas-em-aberto.md` (**PQ-148 a PQ-197**, 50 novas; PQ-189 a PQ-197 da revisão holística). Destaques: `nodejs26.x` em `sa-east-1` (PQ-148, entrou nas 10 mais urgentes, bloqueia o primeiro deploy); dois bundlers e granularidade/versionamento dos remotes (PQ-149 a PQ-152); Swift 6.2 × 6.4.3 no CI (PQ-153); `api-agente` em Fastify ou exceção em Python (PQ-158); geração de contratos e tokens (PQ-166); orçamento do shell e CSP (PQ-183, PQ-184); página pública de exclusão de conta e `.well-known` reais (PQ-180, PQ-182); Cognito real nos frontends (PQ-188). Respondidas por decisão dos agentes e `encaminhadas`: Konsist × task Gradle (PQ-155) e Ajv × zod (PQ-157). Não duplicadas (já existiam): PQ-059, PQ-062, PQ-063, PQ-064, PQ-065, PQ-030, PQ-083, PQ-084, PQ-094.

## Próximos passos sugeridos

1. Responsável aprovar ou ajustar os ADRs 0031 a 0034 e as 20 decisões técnicas da ata.
2. Verificar `nodejs26.x` em `sa-east-1` na conta `dev` antes do primeiro deploy.
3. Fechar as lacunas da fundação: geradores de contratos e de tokens, fontes empacotadas, Cognito real, ids das lojas, página de exclusão de conta.
4. Extrair o núcleo comum do check de arquitetura web; escolher Renovate ou Dependabot.
5. Seguir a sequência de aprovação da iteração 5 (ADR-0002, 0015, 0016, 0008, 0001, 0003).

## Observações para a próxima sessão

- O código existe agora: leia `codigo/README.md` e o README de cada app antes de mexer; o `.xcodeproj` é gerado (`scripts/generate-project.sh`), não versionado.
- O `web-app` usa webpack + Module Federation (não Vite): o ADR-0032 substitui parcialmente o ADR-0021. `web-admin-app` e `landing-page` continuam em Vite.
- O workspace pnpm usa `allowBuilds` explícito e exceções de idade mínima (`webpack-cli@7.3.2`, `webpack-dev-server@6.2.0`); remova as exceções quando a idade mínima passar.
- Dois ADRs (0031, 0033) ainda listam como "em aberto" o que a implementação já decidiu (Konsist, Ajv).
- Aging: nenhuma mudança. Os seis logs têm menos de 30 dias e, pela regra "5 mais recentes **ou** menos de 30 dias", permanecem em `logs/`; a iteração 01 sai das 5 mais recentes mas continua quente até 2027-01-05.
- Próximo ADR livre: **ADR-0035**. Próximo PQ livre: **PQ-198**. Próximo risco livre: **RISCO-027**.
