---
id: VAL-RF-IA-MCP-006
status: rascunho
deriva_de: [01-requisitos-funcionais/04-assistente-ia/capacidades/acesso-por-mcp/historias-de-usuario]
afeta: [app-android, app-ios, web-app, mcp-membros, api-agente]
rf: RF-IA-MCP-006
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2027-01-01
---

# Validação — RF-IA-MCP-006 O que foi feito por MCP aparece em "Ações do assistente"

Requisito: [RF-IA-MCP-006](../../../../01-requisitos-funcionais/04-assistente-ia/capacidades/acesso-por-mcp/historias-de-usuario/README.md#rf-ia-mcp-006--o-que-foi-feito-por-mcp-aparece-em-ações-do-assistente) · capacidade `acesso-por-mcp` · matriz: [RF-IA-MCP-006](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-IA-MCP-006` | `86b93b03db98cced` | — |
| Cenário | `Ação com o nome do cliente` | `2e63becc5980cde1` | — |
| Cenário | `Ação sobre um dependente` | `8a30caeac81f3156` | — |
| Cenário | `Sem valores de saúde` | `ecb79d25c307dcb1` | — |
| Cenário | `Tentativa recusada` | `2d49f37a084f82fd` | — |
| RN | `RN-IA-MCP-008` | `902af151497f0ce2` | — |
| Contrato | `codigo/contratos/agent/queries/ListMyAssistantActions.v1.json` | `465dea118f2ecddd` | — |
| Tela | `assistente-ia/AcoesDoAssistente` | `78ea27b0aeeaa4f2` | — |
| Componente | `Badge` | `ee6d5a9ea892e214` | — |
| Componente | `EmptyState` | `e81b481a75b072a7` | — |
| Componente | `IconButton` | `9f61e15a74322502` | — |
| Componente | `ListItem` | `e28783b7588ad6d2` | — |
| Componente | `NavigationRail` | `6018bfc482d1154d` | — |
| Componente | `TopBar` | `b587f4f3dccd38b7` | — |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-IA-MCP-006` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Ação com o nome do cliente | and | mockado | `codigo/apps/app-android/feature/assistant/src/test/kotlin/com/myfamilypal/feature/assistant/ConversationsTest.kt` | Local (JVM, Gradle, nuvem) | E5 | passou |
| C01 Ação com o nome do cliente | ios | mockado | N/A — ainda não implementado neste componente | — | — | pendente |
| C01 Ação com o nome do cliente | web | mockado | `codigo/apps/web-app/modules/assistant/tests/mcp.test.tsx` | Local (Vitest) | E1 | passou |
| C01 Ação com o nome do cliente | agente | unitário | `codigo/servicos/api-agente/tests/agent/rf-ia-mcp-006.test.ts` | CI ci-api-agente | E2 | passou |
| C01 Ação com o nome do cliente | mcp-mem | unitário | `codigo/servicos/mcp-membros/tests/records.test.ts` | CI ci-mcp-membros | E2 | passou |
| C01 Ação com o nome do cliente | mcp-mem | E2E | `codigo/e2e-channels/journeys/04-assistente-ia/02-consultar-e-alterar.spec.mjs` | dev (cliente MCP de teste) | E4 | passou |
| C02 Ação sobre um dependente | and | mockado | `codigo/apps/app-android/feature/assistant/src/test/kotlin/com/myfamilypal/feature/assistant/ConversationsTest.kt` | Local (JVM, Gradle, nuvem) | E5 | passou |
| C02 Ação sobre um dependente | ios | mockado | N/A — ainda não implementado neste componente | — | — | pendente |
| C02 Ação sobre um dependente | web | mockado | `codigo/apps/web-app/modules/assistant/tests/mcp.test.tsx` | Local (Vitest) | E1 | passou |
| C02 Ação sobre um dependente | agente | unitário | `codigo/servicos/api-agente/tests/agent/rf-ia-mcp-006.test.ts` | CI ci-api-agente | E2 | passou |
| C02 Ação sobre um dependente | mcp-mem | N/A | N/A — sem caso neste componente (tabela de casos de teste do RF) | — | — | N/A |
| C03 Sem valores de saúde | and | mockado | `codigo/apps/app-android/feature/assistant/src/test/kotlin/com/myfamilypal/feature/assistant/ConversationsTest.kt` | Local (JVM, Gradle, nuvem) | E5 | passou |
| C03 Sem valores de saúde | ios | mockado | N/A — ainda não implementado neste componente | — | — | pendente |
| C03 Sem valores de saúde | web | mockado | `codigo/apps/web-app/modules/assistant/tests/mcp.test.tsx` | Local (Vitest) | E1 | passou |
| C03 Sem valores de saúde | agente | unitário | `codigo/servicos/api-agente/tests/agent/rf-ia-mcp-006.test.ts` | CI ci-api-agente | E2 | passou |
| C03 Sem valores de saúde | mcp-mem | unitário | `codigo/servicos/mcp-membros/tests/records.test.ts` | CI ci-mcp-membros | E2 | passou |
| C03 Sem valores de saúde | mcp-mem | E2E | `codigo/e2e-channels/journeys/04-assistente-ia/02-consultar-e-alterar.spec.mjs` | dev (cliente MCP de teste) | E4 | passou |
| C04 Tentativa recusada | and | mockado | `codigo/apps/app-android/feature/assistant/src/test/kotlin/com/myfamilypal/feature/assistant/ConversationsTest.kt` | Local (JVM, Gradle, nuvem) | E5 | passou |
| C04 Tentativa recusada | ios | mockado | N/A — ainda não implementado neste componente | — | — | pendente |
| C04 Tentativa recusada | web | mockado | `codigo/apps/web-app/modules/assistant/tests/mcp.test.tsx` | Local (Vitest) | E1 | passou |
| C04 Tentativa recusada | agente | unitário | `codigo/servicos/api-agente/tests/agent/rf-ia-mcp-006.test.ts` | CI ci-api-agente | E2 | passou |
| C04 Tentativa recusada | mcp-mem | unitário | `codigo/servicos/mcp-membros/tests/records.test.ts` | CI ci-mcp-membros | E2 | passou |
| C04 Tentativa recusada | mcp-mem | E2E | `codigo/e2e-channels/journeys/04-assistente-ia/02-consultar-e-alterar.spec.mjs` | dev (cliente MCP de teste) | E4 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-28 | 18fe53f4e | Local (Vitest) | 251 passou / 0 falhou / 0 pulou (web, módulo do assistente) | PR das telas web do MCP, a abrir |
| E2 | 2026-12-28 | 9863d5507 | Local Node 24 | 686 passou / 0 falhou / 0 pulou (assistente); 108 passou / 0 falhou / 0 pulou (servidor do MCP) | [PR 980](https://github.com/titsch-guilherme/my-family-pal/pull/980) |
| E3 | 2026-12-28 | f33399f6e | dev (cliente MCP de teste) | 1 passou / 0 falhou / 0 pulou (jornada `02-consultar-e-alterar`) | [PR 992](https://github.com/titsch-guilherme/my-family-pal/pull/992) |
| E4 | 2026-12-28 | 82b6515bc | dev (cliente MCP de teste) | 1 passou / 0 falhou / 0 pulou (jornada `02-consultar-e-alterar`) | [PR 992](https://github.com/titsch-guilherme/my-family-pal/pull/992) |
| E5 | 2027-01-01 | `58b00cd97c` | Local (JVM, Gradle, nuvem) | passou | [PR 1176](https://github.com/titsch-guilherme/my-family-pal/pull/1176): `ConversationsTest` e a captura `acoes-do-assistente-mcp` |

## 3. RNF verificados junto

| RNF | Como foi verificado | Execução | Resultado |
|---|---|---|---|

## 4. Revalidações

Uma linha por rodada, escrita pelo `validacao.py revalidar` (`V1` = validação inicial).

| Rodada | Data | Artefatos alterados | Critérios reexecutados | Sem impacto (motivo) | Execução |
|---|---|---|---|---|---|

## 5. Critérios retirados

Cenários removidos da história. A linha sai da tabela 1 e fica aqui com a última prova.

| Critério retirado | Retirado em | Rodada | Última execução | Resultado |
|---|---|---|---|---|

## 6. Desvios e observações

- O iPhone vem depois, no Mac. O teste do web entra com o PR 971.
