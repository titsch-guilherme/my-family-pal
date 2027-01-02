---
id: VAL-RF-IDF-MEMBRO-010
status: rascunho
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia/capacidades/cadastro-de-membros/historias-de-usuario]
afeta: [servico-identidade-familia, api-agente, web-app, app-android, app-ios]
rf: RF-IDF-MEMBRO-010
status_teste: automatizado   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2027-01-02
---

# Validação — RF-IDF-MEMBRO-010 Ações conforme papel, em todos os canais

Requisito: [RF-IDF-MEMBRO-010](../../../../01-requisitos-funcionais/01-identidade-e-familia/capacidades/cadastro-de-membros/historias-de-usuario/README.md#rf-idf-membro-010--ações-conforme-papel-em-todos-os-canais) · capacidade `cadastro-de-membros` · matriz: [RF-IDF-MEMBRO-010](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por | Falta revalidar |
|---|---|---|---|---|
| RF | `RF-IDF-MEMBRO-010` | `b545fd749c1c6927` | E2 | — |
| Cenário | `Interface esconde ações não permitidas` | `38772e31609e8678` | E2 | — |
| Cenário | `Servidor recusa mesmo sem a interface` | `5ffaba13f518a578` | E2 | — |
| Cenário | `Mesma regra no assistente` | `158567a21fd10d85` | E2 | — |
| RN | `RN-IDF-MEMBRO-012` | `e41026e15037a4b4` | E3 | — |
| RN | `RN-IDF-MEMBRO-013` | `04e7ef5e5b250112` | E2 | — |
| Tela | `identidade-e-familia/PerfilAdulto` | `cef4b6dc3e53e052` | E4 | — |
| Componente | `Avatar` | `6401c9f0d21fa338` | E2 | — |
| Componente | `Badge` | `ee6d5a9ea892e214` | E2 | — |
| Componente | `Banner` | `ccded58ba9b878c6` | E2 | — |
| Componente | `Button` | `14619664fcc3d575` | E2 | — |
| Componente | `Card` | `b02205848c0fef54` | E2 | — |
| Componente | `Field` | `d52ff7b13a7cc200` | E2 | — |
| Componente | `IconButton` | `9f61e15a74322502` | E2 | — |
| Componente | `NavigationRail` | `6018bfc482d1154d` | E7 | and |
| Componente | `Sheet` | `3bc0c698c67722db` | E5 | — |
| Componente | `TopBar` | `b587f4f3dccd38b7` | E2 | — |
| Fluxo | `identidade-e-familia/04-perfil-sair-e-excluir-conta` | `44ea7df83fd70f6b` | E2 | — |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-IDF-MEMBRO-010` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Interface esconde ações não permitidas | id-fam | unidade (handlers + DynamoDB em memória) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-idf-membro-010.test.ts` | Local (Vitest) | E5 | passou |
| C01 Interface esconde ações não permitidas | agente | unitário | `codigo/servicos/api-agente/tests/agent/offered-tools.test.ts` | Local (Vitest) | E8 | passou |
| C01 Interface esconde ações não permitidas | web | unidade + UI (jsdom) | `codigo/apps/web-app/modules/family/tests/rf-idf-membro.test.tsx` | Local (Vitest) | E6 | passou |
| C01 Interface esconde ações não permitidas | and | unidade (ViewModel + gateway em memória) | `codigo/apps/app-android/feature/family/src/test/kotlin/com/myfamilypal/feature/family/FamilyAndMembersTest.kt` | Local (JVM, Gradle) | E5 | passou |
| C01 Interface esconde ações não permitidas | ios | unidade (modelo + gateway em memória) | `codigo/apps/app-ios/Packages/Features/Family/Tests/MFPFeatureFamilyTests/FamilyTests.swift` | Local (swift test, macOS) | E7 | passou |
| C01 Interface esconde ações não permitidas | ios | mockado (tela com ViewInspector + gateway em memória) | `codigo/apps/app-ios/Packages/Features/Family/Tests/MFPFeatureFamilyTests/FamilyCaseScreenTests.swift` | Local (swift test, macOS) | E7 | passou |
| C02 Servidor recusa mesmo sem a interface | id-fam | unidade (handlers + DynamoDB em memória) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-idf-membro-010.test.ts` | Local (Vitest) | E5 | passou |
| C02 Servidor recusa mesmo sem a interface | agente | unitário | `codigo/servicos/api-agente/tests/agent/rf-ia-acoes.test.ts` | Local (Vitest) | E8 | passou |
| C02 Servidor recusa mesmo sem a interface | web | componente (React Testing Library + gateway fake) | `codigo/apps/web-app/modules/family/tests/rf-idf-membro.test.tsx` | Local (Vitest) | E6 | passou |
| C02 Servidor recusa mesmo sem a interface | and | unidade (ViewModel, Robolectric Compose ou JVM) | `codigo/apps/app-android/feature/family/src/test/kotlin/com/myfamilypal/feature/family/FamilyRulesScenariosTest.kt` | Local (JVM, Gradle) | E5 | passou |
| C02 Servidor recusa mesmo sem a interface | ios | unidade (modelo + gateway em memória) | `codigo/apps/app-ios/Packages/Features/Family/Tests/MFPFeatureFamilyTests/FamilyScenarioTests.swift` | Local (swift test, macOS) | E7 | passou |
| C02 Servidor recusa mesmo sem a interface | ios | mockado (tela com ViewInspector + gateway em memória) | `codigo/apps/app-ios/Packages/Features/Family/Tests/MFPFeatureFamilyTests/FamilyCaseScreenTests.swift` | Local (swift test, macOS) | E7 | passou |
| C03 Mesma regra no assistente | id-fam | unidade (handlers + DynamoDB em memória) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-idf-membro-010.test.ts` | Local (Vitest) | E5 | passou |
| C03 Mesma regra no assistente | agente | unitário | `codigo/servicos/api-agente/tests/agent/offered-tools.test.ts` | Local (Vitest) | E8 | passou |
| C03 Mesma regra no assistente | web | — | N/A — o assistente ainda não existe: a prova virá de um teste do api-agente em que a ferramenta recebe a recusa do serviço (RF-IA-LIMITES-003) e de um teste do cliente que mostra o aviso `permission` (code review cr01, AST-003) | — | — | — |
| C03 Mesma regra no assistente | and | — | N/A — o assistente ainda não existe: a prova virá de um teste do api-agente em que a ferramenta recebe a recusa do serviço (RF-IA-LIMITES-003) e de um teste do cliente que mostra o aviso `permission` (code review cr01, AST-003) | — | — | — |
| C03 Mesma regra no assistente | ios | — | N/A — o assistente ainda não existe: a prova virá de um teste do api-agente em que a ferramenta recebe a recusa do serviço (RF-IA-LIMITES-003) e de um teste do cliente que mostra o aviso `permission` (code review cr01, AST-003) | — | — | — |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-09 | `a75d4f4` | Local macOS: Vitest (serviço, web-app), Gradle JVM (Android), swift test (iOS) | passou | branch `claude/project-thread-c521po`; ainda sem CI nem PR |
| E2 | 2026-12-12 | `623c7d32` | Local macOS: Vitest (serviço, web-app, landing-page), Gradle JVM e Roborazzi (Android), swift test e snapshots (iOS), Maestro no emulador Android e no simulador iOS | passou | PR titsch-guilherme/my-family-pal#26 (branch `claude/project-thread-mt46xf`); anexos em `06-qualidade/auditorias-de-desenvolvimento/01-identidade-e-familia/_local/`. Suítes: serviço 92+41, web-app 16+67+48+28, landing 160, Android 264 JVM + 22 Maestro, iOS 22+72+20 + 15 snapshots + 22 Maestro; todas passaram. |
| E3 | 2026-12-13 | `94167b3e` | Local macOS: Vitest (serviço, web-app), Gradle JVM (Android), swift test (iOS) | passou | PR titsch-guilherme/my-family-pal#73 (branch `claude/project-thread-llpxgm`, DIV-015, DEC-059); serviço 94 command-side + 42 query-side, web-app todos os módulos (family 87, goals 59), Android `testDebugUnitTest` de todos os módulos, iOS Family 87 e Goals 66; nenhum falhou. Maestro e snapshots não reexecutados nesta rodada (sem emulador ligado) |
| E4 | 2026-12-17 | `a3072a99` | Local macOS: Vitest, Gradle JVM (Android) e swift test (iOS) | passou | main depois do PR titsch-guilherme/my-family-pal#260; serviço command-side 166 e query-side 89; web-app family 155 e account 19; landing-page 176; Android family 307, account 39 e app 20; iOS `Core` 88, Account 30 e Family 168; nenhuma falha |
| E5 | 2026-12-17 | `f9d5452ae` | Local macOS: Vitest, swift test e JVM (Gradle) | passou | PR titsch-guilherme/my-family-pal#256; suítes inteiras de and, id-fam, ios, web, depois da mudança do Sheet e do ActionDock |
| E6 | 2026-12-17 | `6d8a8ccd9` | Local macOS: Vitest | passou | PR titsch-guilherme/my-family-pal#256; web: família 158, conta 19 e shell 80 testes; NavigationRail da r15 |
| E7 | 2026-12-17 | `879c7c6b8` | Local macOS: Vitest, swift test e capturas no simulador (iOS) | passou | PR dos casos do iPhone (branch `claude/project-thread-n2oaao`); iOS: core 86, família 187, conta 30 e 115 capturas; web: família 162, conta 19, web-auth 20, shell 80, ui-web 84 e teclado 16 |
| E8 | 2027-01-02 | `f013623b12` | Local Linux (nuvem): Vitest do `api-agente` (1.503 testes) | passou | PR do `api-agente` da `DIV-2879` |

## 3. RNF verificados junto

| RNF | Como foi verificado | Execução | Resultado |
|---|---|---|---|

## 4. Revalidações

Uma linha por rodada, escrita pelo `validacao.py revalidar` (`V1` = validação inicial).

| Rodada | Data | Artefatos alterados | Critérios reexecutados | Sem impacto (motivo) | Execução |
|---|---|---|---|---|---|
| V1 | 2026-12-11 | validação inicial | C01, C02, C03 | — | E2 |
| V2 | 2026-12-13 | RN `RN-IDF-MEMBRO-012` 381815c0→e41026e1; Tela `identidade-e-familia/PerfilAdulto` 232bcbdb→2efc7bd7; Componente `NavigationRail` 1ef68b25→4feab192; Componente `Sheet` 893ee580→d93df143 | C01, C02, C03 | — | E3 |
| V3 | 2026-12-16 | Tela `identidade-e-familia/PerfilAdulto` 2efc7bd7→cef4b6dc | C01, C02, C03 | — | E4 |
| V4 | 2026-12-16 | Componente `Sheet` d93df143→3bc0c698 | C01, C02, C03 | — | E5 |
| V5 | 2026-12-17 | só web: Componente `NavigationRail` 4feab192→6018bfc4 | C01, C02, C03 | — | E6 |
| V6 | 2026-12-17 | só ios: Componente `NavigationRail` falta em and, ios | C01, C02, C03 | — | E7 |

## 5. Critérios retirados

Cenários removidos da história. A linha sai da tabela 1 e fica aqui com a última prova.

| Critério retirado | Retirado em | Rodada | Última execução | Resultado |
|---|---|---|---|---|

## 6. Desvios e observações

- 2026-12-14 (code review cr01, AST-003): o C03 estava como `passou` no web, no Android e no iOS com testes que não envolvem o assistente (o do Android só mostrava uma conversa escrita pelo próprio teste; o do web e o do iOS repetiam o C02). Nesses três componentes o C03 passa a `N/A` até o api-agente existir. Continua valendo a parte do serviço: `rf-idf-membro-010.test.ts` prova que o comando enviado com ator `assistant` segue a mesma regra de papel.
