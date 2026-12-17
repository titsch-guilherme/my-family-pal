---
id: VAL-RF-SAU-EXECUCAO-011
status: rascunho
deriva_de: [01-requisitos-funcionais/03-saude-e-exercicios/capacidades/execucao-de-treino/historias-de-usuario]
afeta: []
rf: RF-SAU-EXECUCAO-011
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-17
---

# Validação — RF-SAU-EXECUCAO-011 Pausar e retomar o treino

Requisito: [RF-SAU-EXECUCAO-011](../../../../01-requisitos-funcionais/03-saude-e-exercicios/capacidades/execucao-de-treino/historias-de-usuario/README.md#rf-sau-execucao-011--pausar-e-retomar-o-treino) · capacidade `execucao-de-treino` · matriz: [RF-SAU-EXECUCAO-011](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-SAU-EXECUCAO-011` | `2bb5d0190029fe9b` | E6 |
| Cenário | `Pausar o treino` | `c690cbce4f384e7f` | E6 |
| Cenário | `Retomar` | `b4bb7df8f6396c15` | E6 |
| Cenário | `Pausa fora do app` | `3ecf0050eed05418` | E6 |
| RN | `RN-SAU-EXECUCAO-014` | `85164c36ce624b8d` | E6 |
| Contrato | `codigo/contratos/health/commands/FinishWorkoutSession.v1.json` | `66b64dc0544dc057` | E6 |
| Contrato | `codigo/contratos/health/queries/GetActiveWorkoutSession.v1.json` | `e189f1fba6ce8b9b` | E6 |
| Contrato | `codigo/contratos/health/commands/UpdateWorkoutSessionDraft.v1.json` | `fb45a0891d6180ac` | E6 |
| Tela | `saude-e-exercicios/ExecucaoTreino` | `a8eae146f18e86ca` | E6 |
| Componente | `Banner` | `ccded58ba9b878c6` | E6 |
| Componente | `Button` | `14619664fcc3d575` | E6 |
| Componente | `Chip` | `e8dd6477845bc4e8` | E6 |
| Componente | `EmptyState` | `e81b481a75b072a7` | E6 |
| Componente | `IconButton` | `9f61e15a74322502` | E6 |
| Componente | `ListItem` | `e28783b7588ad6d2` | E6 |
| Componente | `NavigationRail` | `6018bfc482d1154d` | E6 |
| Componente | `RestTimer` | `863e1849bde4e57a` | E6 |
| Componente | `SetRow` | `7ca14cadeb36cf5c` | E6 |
| Componente | `Sheet` | `3bc0c698c67722db` | E6 |
| Componente | `StepProgress` | `31f512198ce7e7a4` | E6 |
| Componente | `TopBar` | `b587f4f3dccd38b7` | E6 |
| Fluxo | `saude-e-exercicios/02-fazer-treino-guiado` | `7c5fc2e98682dd63` | E6 |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-SAU-EXECUCAO-011` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Pausar o treino | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-execucao.test.ts` | Local (Vitest) | E3 | passou |
| C02 Retomar | sau | unidade | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-execucao.test.ts` | Local (Vitest) | E3 | passou |
| C03 Pausa fora do app | sau | — | N/A — acontece no aparelho; a tabela de casos de teste não pede o serviço | — | — | — |
| C01 Pausar o treino | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-execucao-011.test.tsx` | Local (Vitest) | E4 | passou |
| C02 Retomar | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-execucao-011.test.tsx` | Local (Vitest) | E4 | passou |
| C01 Pausar o treino | web | unitário (domínio, sem tela) | `codigo/apps/web-app/modules/workouts/tests/session-rules.test.ts` | Local (Vitest) | E4 | passou |
| C01 Pausar o treino | ios |  |  |  |  |  |
| C02 Retomar | web | unitário (domínio, sem tela) | `codigo/apps/web-app/modules/workouts/tests/session-rules.test.ts` | Local (Vitest) | E4 | passou |
| C02 Retomar | ios |  |  |  |  |  |
| C03 Pausa fora do app | web | — | N/A — só nos apps: Live Activity e notificação fixa | — | — | — |
| C03 Pausa fora do app | ios |  |  |  |  |  |
| C01 Pausar o treino | and | unitário (JUnit) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/SessionRulesUnitTest.kt` | Local (JVM, Gradle) | E9 | passou |
| C01 Pausar o treino | and | mockado (Compose/Robolectric + repositórios em memória) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/SessionScreenTest.kt` | Local (JVM, Gradle) | E9 | passou |
| C02 Retomar | and | unitário (JUnit) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/SessionRulesUnitTest.kt` | Local (JVM, Gradle) | E9 | passou |
| C02 Retomar | and | mockado (Compose/Robolectric + repositórios em memória) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/SessionScreenTest.kt` | Local (JVM, Gradle) | E9 | passou |
| C03 Pausa fora do app | and | mockado (Compose/Robolectric + repositórios em memória) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/RestAlertsTest.kt` | Local (JVM, Gradle) | E9 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-16 | `6f386b7c7` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#263 |
| E2 | 2026-12-17 | `59386656a` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#264 |
| E3 | 2026-12-17 | `732cae2` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#263 |
| E4 | 2026-12-17 | `18819f63c` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#264 |
| E5 | 2026-12-17 | `14a35097b` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#282 |
| E6 | 2026-12-17 | `47ebbae5e` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#282 |
| E7 | 2026-12-17 | `e497788ac` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#282 |
| E8 | 2026-12-17 | `9d19388ca` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#282 |
| E9 | 2026-12-17 | `950a3033b` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#282 |

## 3. RNF verificados junto

| RNF | Como foi verificado | Execução | Resultado |
|---|---|---|---|

## 4. Revalidações

Uma linha por rodada, escrita pelo `validacao.py revalidar` (`V1` = validação inicial).

| Rodada | Data | Artefatos alterados | Critérios reexecutados | Sem impacto (motivo) | Execução |
|---|---|---|---|---|---|
| V1 | 2026-12-17 | validação inicial | C01, C02, C03 | — | E6 |

## 5. Critérios retirados

Cenários removidos da história. A linha sai da tabela 1 e fica aqui com a última prova.

| Critério retirado | Retirado em | Rodada | Última execução | Resultado |
|---|---|---|---|---|

## 6. Desvios e observações

Nenhum.
