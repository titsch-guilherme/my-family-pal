---
id: VAL-RF-IA-MCP-001
status: rascunho
deriva_de: [01-requisitos-funcionais/04-assistente-ia/capacidades/acesso-por-mcp/historias-de-usuario]
afeta: [app-android, app-ios, web-app, mcp-membros, servico-identidade-familia]
rf: RF-IA-MCP-001
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-28
---

# Validação — RF-IA-MCP-001 Só o membro liberado usa o MCP

Requisito: [RF-IA-MCP-001](../../../../01-requisitos-funcionais/04-assistente-ia/capacidades/acesso-por-mcp/historias-de-usuario/README.md#rf-ia-mcp-001--só-o-membro-liberado-usa-o-mcp) · capacidade `acesso-por-mcp` · matriz: [RF-IA-MCP-001](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-IA-MCP-001` | `59973714b3318040` | — |
| Cenário | `Nasce desligado` | `16e9c0e8724963e1` | — |
| Cenário | `Liberar um membro não libera a família` | `b6f2cb176f254275` | — |
| Cenário | `O administrador da família não libera` | `43bf9839df350e95` | — |
| Cenário | `Acesso retirado` | `29ce0624a053ac2e` | — |
| Cenário | `Dependente não entra` | `8cc1cb856a5caba9` | — |
| Cenário | `Saída da família` | `f2ab43b38d0ef76b` | — |
| Cenário | `Assistente pausado` | `c80a8a8d979f4fac` | — |
| RN | `RN-IA-MCP-001` | `33a9a732e52028c5` | — |
| RN | `RN-IA-MCP-002` | `4b8253c9d7014f89` | — |
| Contrato | `codigo/contratos/family/queries/GetMyMcpAccess.v1.json` | `77420748965e4257` | — |
| Tela | `assistente-ia/ConexaoMcp` | `5252676fd158b6df` | — |
| Componente | `ActionDock` | `d67f7589857e9fd0` | — |
| Componente | `Banner` | `ccded58ba9b878c6` | — |
| Componente | `Button` | `14619664fcc3d575` | — |
| Componente | `Card` | `45548f5420e11dbb` | — |
| Componente | `EmptyState` | `e81b481a75b072a7` | — |
| Componente | `Field` | `d52ff7b13a7cc200` | — |
| Componente | `ListItem` | `e28783b7588ad6d2` | — |
| Componente | `NavigationRail` | `6018bfc482d1154d` | — |
| Componente | `Snackbar` | `4043294fb5739ed8` | — |
| Componente | `TopBar` | `b587f4f3dccd38b7` | — |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-IA-MCP-001` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Nasce desligado | mcp-mem | unitário | `codigo/servicos/mcp-membros/tests/access.test.ts` | CI ci-mcp-membros | E2 | passou |
| C01 Nasce desligado | mcp-mem | mockado | `codigo/servicos/mcp-membros/tests/access.test.ts` | CI ci-mcp-membros | E2 | passou |
| C01 Nasce desligado | mcp-mem | E2E | `codigo/e2e-channels/journeys/04-assistente-ia/01-conectar-e-perder-o-acesso.spec.mjs` | dev (cliente MCP de teste) | E7 | passou |
| C01 Nasce desligado | id-fam | unitário | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-ia-mcp-access.test.ts` | CI ci-servicos | E4 | passou |
| C01 Nasce desligado | web | N/A | N/A — sem caso neste componente (tabela de casos de teste do RF) | — | — | N/A |
| C01 Nasce desligado | and | N/A | N/A — sem caso neste componente (tabela de casos de teste do RF) | — | — | N/A |
| C02 Liberar um membro não libera a família | mcp-mem | mockado | `codigo/servicos/mcp-membros/tests/access.test.ts` | CI ci-mcp-membros | E2 | passou |
| C02 Liberar um membro não libera a família | mcp-mem | E2E | `codigo/e2e-channels/journeys/04-assistente-ia/01-conectar-e-perder-o-acesso.spec.mjs` | dev (cliente MCP de teste) | E7 | passou |
| C02 Liberar um membro não libera a família | id-fam | unitário | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-ia-mcp-access.test.ts` | CI ci-servicos | E4 | passou |
| C02 Liberar um membro não libera a família | web | N/A | N/A — sem caso neste componente (tabela de casos de teste do RF) | — | — | N/A |
| C02 Liberar um membro não libera a família | and | N/A | N/A — sem caso neste componente (tabela de casos de teste do RF) | — | — | N/A |
| C03 O administrador da família não libera | ios | mockado | N/A — ainda não implementado neste componente | — | — | pendente |
| C03 O administrador da família não libera | web | mockado | `codigo/apps/web-app/modules/assistant/tests/mcp.test.tsx` | Local (Vitest) | E3 | passou |
| C03 O administrador da família não libera | id-fam | unitário | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-ia-mcp-access.test.ts` | CI ci-servicos | E4 | passou |
| C03 O administrador da família não libera | mcp-mem | N/A | N/A — sem caso neste componente (tabela de casos de teste do RF) | — | — | N/A |
| C04 Acesso retirado | mcp-mem | unitário | `codigo/servicos/mcp-membros/tests/access.test.ts` | CI ci-mcp-membros | E2 | passou |
| C04 Acesso retirado | mcp-mem | mockado | `codigo/servicos/mcp-membros/tests/access.test.ts` | CI ci-mcp-membros | E2 | passou |
| C04 Acesso retirado | mcp-mem | E2E | `codigo/e2e-channels/journeys/04-assistente-ia/01-conectar-e-perder-o-acesso.spec.mjs` | dev (cliente MCP de teste) | E7 | passou |
| C04 Acesso retirado | id-fam | unitário | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-ia-mcp-access.test.ts` | CI ci-servicos | E5 | passou |
| C04 Acesso retirado | web | N/A | N/A — sem caso neste componente (tabela de casos de teste do RF) | — | — | N/A |
| C04 Acesso retirado | and | N/A | N/A — sem caso neste componente (tabela de casos de teste do RF) | — | — | N/A |
| C05 Dependente não entra | mcp-mem | mockado | `codigo/servicos/mcp-membros/tests/access.test.ts` | CI ci-mcp-membros | E2 | passou |
| C05 Dependente não entra | mcp-mem | E2E | `codigo/e2e-channels/journeys/04-assistente-ia/01-conectar-e-perder-o-acesso.spec.mjs` | dev (cliente MCP de teste) | E7 | passou |
| C05 Dependente não entra | id-fam | unitário | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-ia-mcp-access.test.ts` | CI ci-servicos | E4 | passou |
| C05 Dependente não entra | web | N/A | N/A — sem caso neste componente (tabela de casos de teste do RF) | — | — | N/A |
| C05 Dependente não entra | and | N/A | N/A — sem caso neste componente (tabela de casos de teste do RF) | — | — | N/A |
| C06 Saída da família | mcp-mem | E2E | `codigo/e2e-channels/journeys/04-assistente-ia/01-conectar-e-perder-o-acesso.spec.mjs` | dev (cliente MCP de teste) | E7 | passou |
| C06 Saída da família | id-fam | unitário | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-ia-mcp-access.test.ts` | CI ci-servicos | E4 | passou |
| C06 Saída da família | web | N/A | N/A — sem caso neste componente (tabela de casos de teste do RF) | — | — | N/A |
| C06 Saída da família | and | N/A | N/A — sem caso neste componente (tabela de casos de teste do RF) | — | — | N/A |
| C07 Assistente pausado | mcp-mem | unitário | `codigo/servicos/mcp-membros/tests/access.test.ts` | CI ci-mcp-membros | E2 | passou |
| C07 Assistente pausado | mcp-mem | mockado | `codigo/servicos/mcp-membros/tests/access.test.ts` | CI ci-mcp-membros | E2 | passou |
| C07 Assistente pausado | web | N/A | N/A — sem caso neste componente (tabela de casos de teste do RF) | — | — | N/A |
| C07 Assistente pausado | id-fam | N/A | N/A — sem caso neste componente (tabela de casos de teste do RF) | — | — | N/A |
| C07 Assistente pausado | and | N/A | N/A — sem caso neste componente (tabela de casos de teste do RF) | — | — | N/A |
| C03 O administrador da família não libera | and | mockado (Compose + Robolectric) | `codigo/apps/app-android/feature/assistant/src/test/kotlin/com/myfamilypal/feature/assistant/McpTest.kt` | Local (JVM, Gradle) | E8 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-28 | e6e67385c | Local Node 24 | 83 passou / 0 falhou / 0 pulou (servidor do MCP) | [PR 967](https://github.com/titsch-guilherme/my-family-pal/pull/967) |
| E2 | 2026-12-28 | 16fa238ba | Local Node 24 | 84 passou / 0 falhou / 0 pulou (servidor do MCP) | [PR 967](https://github.com/titsch-guilherme/my-family-pal/pull/967) |
| E3 | 2026-12-28 | 18fe53f4e | Local (Vitest) | 251 passou / 0 falhou / 0 pulou (web, módulo do assistente) | [PR 971](https://github.com/titsch-guilherme/my-family-pal/pull/971) |
| E4 | 2026-12-28 | 4b1ba9ce7 | Local Node 24 | 476 passou / 0 falhou / 0 pulou (serviço de identidade e família) | [PR 972](https://github.com/titsch-guilherme/my-family-pal/pull/972) |
| E5 | 2026-12-28 | 9863d5507 | Local Node 24 | 297 passou / 0 falhou / 0 pulou (escrita da identidade) | [PR 980](https://github.com/titsch-guilherme/my-family-pal/pull/980) |
| E6 | 2026-12-28 | f33399f6e | dev (cliente MCP de teste) | 1 passou / 0 falhou / 0 pulou (jornada `01-conectar-e-perder-o-acesso`) | [PR 992](https://github.com/titsch-guilherme/my-family-pal/pull/992) |
| E7 | 2026-12-28 | 82b6515bc | dev (cliente MCP de teste) | 1 passou / 0 falhou / 0 pulou (jornada `01-conectar-e-perder-o-acesso`) | [PR 992](https://github.com/titsch-guilherme/my-family-pal/pull/992) |
| E8 | 2027-01-02 | `51476f83` | Local (JVM, Gradle) | passou | [PR 1259](https://github.com/titsch-guilherme/my-family-pal/pull/1259); anexos em `06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/_local/` |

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

- O servidor e o serviço de identidade e família. A pausa, as exigências da equipe e o registro das ações ainda são simulados nos testes do servidor, que não é publicado antes de ter os adaptadores de verdade.
- O E2E em `dev` do `mcp-mem` ainda não existe: depende do cliente de teste do `RF-IA-MCP-009`.
- Web: a tela é provada com o serviço simulado. As jornadas contra `dev` esperam o serviço responder `GetMyMcpAccess`.
