---
id: VAL-RF-IA-MCP-007
status: rascunho
deriva_de: [01-requisitos-funcionais/04-assistente-ia/capacidades/acesso-por-mcp/historias-de-usuario]
afeta: [app-android, app-ios, web-app, mcp-membros, servico-identidade-familia]
rf: RF-IA-MCP-007
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-28
---

# Validação — RF-IA-MCP-007 Ver e desconectar os clientes conectados

Requisito: [RF-IA-MCP-007](../../../../01-requisitos-funcionais/04-assistente-ia/capacidades/acesso-por-mcp/historias-de-usuario/README.md#rf-ia-mcp-007--ver-e-desconectar-os-clientes-conectados) · capacidade `acesso-por-mcp` · matriz: [RF-IA-MCP-007](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-IA-MCP-007` | `d25f987ec2d076a1` | — |
| Cenário | `Lista` | `ab0d159f00bc006e` | — |
| Cenário | `Desconectar` | `e2ecc4d66cd8a720` | — |
| Cenário | `Nenhum cliente` | `87a2ab7e6944c283` | — |
| Cenário | `Acesso retirado pela equipe` | `07c769cc6425694c` | — |
| RN | `RN-IA-MCP-009` | `834e8395424a8e4b` | — |
| Contrato | `codigo/contratos/family/commands/DisconnectMcpClient.v1.json` | `0f9e10214d621894` | — |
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

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-IA-MCP-007` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Lista | ios | mockado | N/A — ainda não implementado neste componente | — | — | pendente |
| C01 Lista | web | mockado | `codigo/apps/web-app/modules/assistant/tests/mcp.test.tsx` | Local (Vitest) | E3 | passou |
| C01 Lista | mcp-mem | N/A | N/A — sem caso neste componente (tabela de casos de teste do RF) | — | — | N/A |
| C01 Lista | id-fam | N/A | N/A — sem caso neste componente (tabela de casos de teste do RF) | — | — | N/A |
| C02 Desconectar | ios | mockado | N/A — ainda não implementado neste componente | — | — | pendente |
| C02 Desconectar | web | mockado | `codigo/apps/web-app/modules/assistant/tests/mcp.test.tsx` | Local (Vitest) | E3 | passou |
| C02 Desconectar | mcp-mem | unitário | `codigo/servicos/mcp-membros/tests/access.test.ts` | CI ci-mcp-membros | E2 | passou |
| C02 Desconectar | mcp-mem | E2E | `codigo/e2e-channels/journeys/04-assistente-ia/01-conectar-e-perder-o-acesso.spec.mjs` | dev (cliente MCP de teste) | E7 | passou |
| C02 Desconectar | id-fam | unitário | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-ia-mcp-access.test.ts` | CI ci-servicos | E5 | passou |
| C03 Nenhum cliente | ios | mockado | N/A — ainda não implementado neste componente | — | — | pendente |
| C03 Nenhum cliente | web | mockado | `codigo/apps/web-app/modules/assistant/tests/mcp.test.tsx` | Local (Vitest) | E3 | passou |
| C03 Nenhum cliente | web | E2E | `codigo/e2e-web/journeys/04-assistente-ia/03-conectar-outra-ia.spec.mjs` | dev (Playwright) | E8 | passou |
| C03 Nenhum cliente | mcp-mem | N/A | N/A — sem caso neste componente (tabela de casos de teste do RF) | — | — | N/A |
| C03 Nenhum cliente | id-fam | N/A | N/A — sem caso neste componente (tabela de casos de teste do RF) | — | — | N/A |
| C04 Acesso retirado pela equipe | ios | mockado | N/A — ainda não implementado neste componente | — | — | pendente |
| C04 Acesso retirado pela equipe | web | mockado | `codigo/apps/web-app/modules/assistant/tests/mcp.test.tsx` | Local (Vitest) | E3 | passou |
| C04 Acesso retirado pela equipe | mcp-mem | N/A | N/A — sem caso neste componente (tabela de casos de teste do RF) | — | — | N/A |
| C04 Acesso retirado pela equipe | id-fam | N/A | N/A — sem caso neste componente (tabela de casos de teste do RF) | — | — | N/A |
| C01 Lista | and | mockado (Compose + Robolectric) | `codigo/apps/app-android/feature/assistant/src/test/kotlin/com/myfamilypal/feature/assistant/McpTest.kt` | Local (JVM, Gradle) | E9 | passou |
| C02 Desconectar | and | mockado (Compose + Robolectric) | `codigo/apps/app-android/feature/assistant/src/test/kotlin/com/myfamilypal/feature/assistant/McpTest.kt` | Local (JVM, Gradle) | E9 | passou |
| C03 Nenhum cliente | and | mockado (Compose + Robolectric) | `codigo/apps/app-android/feature/assistant/src/test/kotlin/com/myfamilypal/feature/assistant/McpTest.kt` | Local (JVM, Gradle) | E9 | passou |
| C03 Nenhum cliente | and | E2E caixa preta (Maestro, contra dev) | `codigo/e2e-mobile/flows/04-assistente-ia/03-conectar-outra-ia.yaml` | dev | E10 | passou |
| C04 Acesso retirado pela equipe | and | mockado (Compose + Robolectric) | `codigo/apps/app-android/feature/assistant/src/test/kotlin/com/myfamilypal/feature/assistant/McpTest.kt` | Local (JVM, Gradle) | E9 | passou |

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
| E8 | 2026-12-28 | f4ef2e225 | dev (Playwright) | 1 passou / 0 falhou / 0 pulou (jornada `03-conectar-outra-ia`) | [PR 996](https://github.com/titsch-guilherme/my-family-pal/pull/996) |
| E9 | 2027-01-02 | `51476f83` | Local (JVM, Gradle) | passou | [PR 1259](https://github.com/titsch-guilherme/my-family-pal/pull/1259); anexos em `06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/_local/` |
| E10 | 2027-01-02 | 29a1b1620b | dev (emulador Android) | 1 passou / 0 falhou / 0 pulou (jornada `03-conectar-outra-ia`, no lote que junta este PR a outros três) | [PR 1259](https://github.com/titsch-guilherme/my-family-pal/pull/1259) |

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
