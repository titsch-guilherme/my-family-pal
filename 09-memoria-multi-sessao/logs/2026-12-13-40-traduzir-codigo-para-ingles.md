---
id: MEM-LOG-2026-12-13-40
iteracao: 40
status: ativo
data: 2026-12-13
executado_por: agente (Claude Code, Mac do responsável, worktree inspiring-elbakyan-97d731)
pedido: thread "Projeto para criar app de gestão familiar" ([prompt](../../98-prompt/2026-12-13-005-traduzir-codigo-para-ingles.md))
atualizado: 2026-12-13
resumo: "Tradução do código para inglês, primeira leva (`RNF-MANUT-015`, achado 11 do code review): 466 arquivos de serviços, web, Android, iOS e Maestro; textos de interface, títulos de cenário e dados de exemplo ficam; 142 arquivos das branches ativas adiados para uma segunda leva"
---

# Iteração 40 — Tradução do código para inglês (primeira leva)

## Pedido

Seguir com a correção do achado 11 do [code review retroativo](../../08-governanca/atas-e-decisoes/2026-12-13-code-review-retroativo.md): o código de `codigo/` com comentários, mensagens e nomes de teste em português, contra a regra HARD `RNF-MANUT-015` do `AGENTS.md`.

## O que foi feito

Branch `claude/project-thread-115azc`, a partir da `main` em `6ef3b2d2`. 466 arquivos de `codigo/` traduzidos, sem mudança de comportamento:

| Área | Entrega |
|---|---|
| Serviços | `service-kit`, `_template-servico` (command e query) e `servico-identidade-familia` fora das áreas em andamento, inclusive o script `new-service.ts` |
| Web | pacotes (`ui-web`, `web-auth`, `web-config`, `web-navigation`, `web-networking`, `web-runtime`, `web-telemetry`), módulos e shell do web-app, web-admin-app e landing page |
| Android | `app`, `build-logic`, `core` e `feature` fora das áreas em andamento |
| iOS | Packages, alvo do app e scripts |
| Maestro | comentários dos fluxos e subfluxos (nomes de fluxo e textos da tela ficam) |

O que foi traduzido: comentários, mensagens de erro e de log (inclusive o `detail` dos ProblemDetails da API, porque os clientes decidem pelo `code`), mensagens de validação de configuração e nomes de teste em texto livre (mantendo `[RF-...]` e `Cnn`, que a auditoria usa para casar teste e cenário).

O que fica em português de propósito:

- Textos de interface e dicionários de tradução (pt-BR é um dos idiomas do produto), e as asserções de teste sobre esses textos.
- Nomes de teste que são exatamente o título de um cenário Gherkin ou de um RF: o `auditoria_dev.py` casa teste e cenário pelo título.
- Dados de exemplo e de semente (nomes de família, títulos de exemplo), arquivos gerados e nomes de pasta.

## Verificação

- `pnpm -r typecheck`, `pnpm -r test` e `pnpm lint` em `codigo/`: verdes.
- Android: `./gradlew testDevDebugUnitTest testDebugUnitTest :core:common:test :core:contracts:test verifyArchitecture` verde (sem emulador).
- iOS: `scripts/verify.sh` (regras de dependência, `swift build` e `swift test` de cada pacote). O único teste que falha, `[RF-IDF-AUTH-001] C01` do pacote Account, lê o `MyFamilyPal/Info.plist`, que o XcodeGen gera e o `.gitignore` exclui: falha igual sem o projeto gerado, sem relação com a tradução.
- Varredura final por linhas de comentário e mensagens em português que o primeiro detector deixou passar.

## Pendências deixadas

Ficaram de fora os 142 arquivos em português que as branches ativas alteraram nos últimos três dias (módulo 03 nas três plataformas, PR 62 dos bugs do módulo 01, PR 64 de observabilidade e as threads de dependentes, assistente e variantes). Traduzi-los agora geraria conflito em todas elas. Entram numa segunda leva depois que essas branches forem mergeadas; código novo nessas threads já deve nascer em inglês.

Arquivos adiados, por pasta:

```
  34 apps/app-android/feature
  31 apps/app-ios/Packages
  26 apps/web-app/modules
  13 apps/app-android/core
   5 pacotes/service-kit/src
   5 apps/web-app/shell
   5 apps/app-android/app
   3 servicos/servicos-cqrs/_template-servico
   2 servicos/servicos-cqrs/servico-identidade-familia
   2 pacotes/ui-web/src
   2 apps/web-app/tooling
   2 apps/app-ios/MyFamilyPal
   2 apps/app-android/build-logic
   1 pacotes/web-telemetry/src
   1 pacotes/web-runtime/src
   1 pacotes/web-navigation/src
   1 pacotes/ui-web/tests
   1 infra/envs/_schema.ts
   1 contratos/src/index.ts
   1 apps/landing-page/src
   1 apps/app-ios/scripts
   1 apps/app-ios/project.yml
   1 apps/app-android/settings.gradle.kts
```
