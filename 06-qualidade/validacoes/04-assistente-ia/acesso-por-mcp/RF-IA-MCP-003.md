---
id: VAL-RF-IA-MCP-003
status: rascunho
deriva_de: [01-requisitos-funcionais/04-assistente-ia/capacidades/acesso-por-mcp/historias-de-usuario]
afeta: [app-android, app-ios, web-app, mcp-membros, servico-identidade-familia]
rf: RF-IA-MCP-003
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-28
---

# Validação — RF-IA-MCP-003 Aviso e aceite antes de conectar

Requisito: [RF-IA-MCP-003](../../../../01-requisitos-funcionais/04-assistente-ia/capacidades/acesso-por-mcp/historias-de-usuario/README.md#rf-ia-mcp-003--aviso-e-aceite-antes-de-conectar) · capacidade `acesso-por-mcp` · matriz: [RF-IA-MCP-003](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-IA-MCP-003` | `e3228999b11da54b` | — |
| Cenário | `Aviso` | `d399f8f55c1f7fea` | — |
| Cenário | `Sem aceite não funciona` | `43567bcb95d9052f` | — |
| Cenário | `Aceite registrado` | `9de05a2a14e0b482` | — |
| Cenário | `Voltar atrás` | `d9341582bb855d7f` | — |
| Cenário | `Texto novo` | `8fa0b49733eb3612` | — |
| RN | `RN-IA-MCP-004` | `80a595eb550193da` | — |
| Contrato | `codigo/contratos/family/commands/AcceptMcpNotice.v1.json` | `e665d22e275dcba3` | — |
| Contrato | `codigo/contratos/family/queries/GetMyMcpAccess.v1.json` | `77420748965e4257` | — |
| Contrato | `codigo/contratos/family/commands/WithdrawMcpNotice.v1.json` | `666132ef965217cd` | — |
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

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-IA-MCP-003` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Aviso | ios | mockado | N/A — ainda não implementado neste componente | — | — | pendente |
| C01 Aviso | web | mockado | `codigo/apps/web-app/modules/assistant/tests/mcp.test.tsx` | Local (Vitest) | E3 | passou |
| C01 Aviso | mcp-mem | N/A | N/A — sem caso neste componente (tabela de casos de teste do RF) | — | — | N/A |
| C01 Aviso | id-fam | N/A | N/A — sem caso neste componente (tabela de casos de teste do RF) | — | — | N/A |
| C02 Sem aceite não funciona | mcp-mem | unitário | `codigo/servicos/mcp-membros/tests/access.test.ts` | CI ci-mcp-membros | E2 | passou |
| C02 Sem aceite não funciona | mcp-mem | mockado | `codigo/servicos/mcp-membros/tests/access.test.ts` | CI ci-mcp-membros | E2 | passou |
| C02 Sem aceite não funciona | mcp-mem | E2E | `codigo/e2e-channels/journeys/04-assistente-ia/01-conectar-e-perder-o-acesso.spec.mjs` | dev (cliente MCP de teste) | E6 | passou |
| C02 Sem aceite não funciona | web | N/A | N/A — sem caso neste componente (tabela de casos de teste do RF) | — | — | N/A |
| C02 Sem aceite não funciona | id-fam | N/A | N/A — sem caso neste componente (tabela de casos de teste do RF) | — | — | N/A |
| C02 Sem aceite não funciona | and | N/A | N/A — sem caso neste componente (tabela de casos de teste do RF) | — | — | N/A |
| C03 Aceite registrado | ios | mockado | N/A — ainda não implementado neste componente | — | — | pendente |
| C03 Aceite registrado | web | mockado | `codigo/apps/web-app/modules/assistant/tests/mcp.test.tsx` | Local (Vitest) | E3 | passou |
| C03 Aceite registrado | web | E2E | `codigo/e2e-web/journeys/04-assistente-ia/03-conectar-outra-ia.spec.mjs` | dev (Playwright) | E7 | passou |
| C03 Aceite registrado | id-fam | unitário | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-ia-mcp-access.test.ts` | CI ci-servicos | E4 | passou |
| C03 Aceite registrado | mcp-mem | N/A | N/A — sem caso neste componente (tabela de casos de teste do RF) | — | — | N/A |
| C04 Voltar atrás | ios | mockado | N/A — ainda não implementado neste componente | — | — | pendente |
| C04 Voltar atrás | web | mockado | `codigo/apps/web-app/modules/assistant/tests/mcp.test.tsx` | Local (Vitest) | E3 | passou |
| C04 Voltar atrás | web | E2E | `codigo/e2e-web/journeys/04-assistente-ia/03-conectar-outra-ia.spec.mjs` | dev (Playwright) | E7 | passou |
| C04 Voltar atrás | mcp-mem | unitário | `codigo/servicos/mcp-membros/tests/access.test.ts` | CI ci-mcp-membros | E2 | passou |
| C04 Voltar atrás | mcp-mem | E2E | `codigo/e2e-channels/journeys/04-assistente-ia/01-conectar-e-perder-o-acesso.spec.mjs` | dev (cliente MCP de teste) | E6 | passou |
| C04 Voltar atrás | id-fam | unitário | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-ia-mcp-access.test.ts` | CI ci-servicos | E4 | passou |
| C05 Texto novo | ios | mockado | N/A — ainda não implementado neste componente | — | — | pendente |
| C05 Texto novo | web | mockado | `codigo/apps/web-app/modules/assistant/tests/mcp.test.tsx` | Local (Vitest) | E3 | passou |
| C05 Texto novo | id-fam | unitário | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-ia-mcp-access.test.ts` | CI ci-servicos | E4 | passou |
| C05 Texto novo | mcp-mem | N/A | N/A — sem caso neste componente (tabela de casos de teste do RF) | — | — | N/A |
| C01 Aviso | and | mockado (Compose + Robolectric) | `codigo/apps/app-android/feature/assistant/src/test/kotlin/com/myfamilypal/feature/assistant/McpTest.kt` | Local (JVM, Gradle) | E8 | passou |
| C03 Aceite registrado | and | mockado (Compose + Robolectric) | `codigo/apps/app-android/feature/assistant/src/test/kotlin/com/myfamilypal/feature/assistant/McpTest.kt` | Local (JVM, Gradle) | E8 | passou |
| C03 Aceite registrado | and | E2E caixa preta (Maestro, contra dev) | `codigo/e2e-mobile/flows/04-assistente-ia/03-conectar-outra-ia.yaml` | dev | E9 | passou |
| C04 Voltar atrás | and | mockado (Compose + Robolectric) | `codigo/apps/app-android/feature/assistant/src/test/kotlin/com/myfamilypal/feature/assistant/McpTest.kt` | Local (JVM, Gradle) | E8 | passou |
| C04 Voltar atrás | and | E2E caixa preta (Maestro, contra dev) | `codigo/e2e-mobile/flows/04-assistente-ia/03-conectar-outra-ia.yaml` | dev | E9 | passou |
| C05 Texto novo | and | mockado (Compose + Robolectric) | `codigo/apps/app-android/feature/assistant/src/test/kotlin/com/myfamilypal/feature/assistant/McpTest.kt` | Local (JVM, Gradle) | E8 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-28 | e6e67385c | Local Node 24 | 83 passou / 0 falhou / 0 pulou (servidor do MCP) | [PR 967](https://github.com/titsch-guilherme/my-family-pal/pull/967) |
| E2 | 2026-12-28 | 16fa238ba | Local Node 24 | 84 passou / 0 falhou / 0 pulou (servidor do MCP) | [PR 967](https://github.com/titsch-guilherme/my-family-pal/pull/967) |
| E3 | 2026-12-28 | 18fe53f4e | Local (Vitest) | 251 passou / 0 falhou / 0 pulou (web, módulo do assistente) | [PR 971](https://github.com/titsch-guilherme/my-family-pal/pull/971) |
| E4 | 2026-12-28 | 4b1ba9ce7 | Local Node 24 | 476 passou / 0 falhou / 0 pulou (serviço de identidade e família) | [PR 972](https://github.com/titsch-guilherme/my-family-pal/pull/972) |
| E5 | 2026-12-28 | f33399f6e | dev (cliente MCP de teste) | 1 passou / 0 falhou / 0 pulou (jornada `01-conectar-e-perder-o-acesso`) | [PR 992](https://github.com/titsch-guilherme/my-family-pal/pull/992) |
| E6 | 2026-12-28 | 82b6515bc | dev (cliente MCP de teste) | 1 passou / 0 falhou / 0 pulou (jornada `01-conectar-e-perder-o-acesso`) | [PR 992](https://github.com/titsch-guilherme/my-family-pal/pull/992) |
| E7 | 2026-12-28 | f4ef2e225 | dev (Playwright) | 1 passou / 0 falhou / 0 pulou (jornada `03-conectar-outra-ia`) | [PR 996](https://github.com/titsch-guilherme/my-family-pal/pull/996) |
| E8 | 2027-01-02 | `51476f83` | Local (JVM, Gradle) | passou | [PR 1259](https://github.com/titsch-guilherme/my-family-pal/pull/1259); anexos em `06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/_local/` |
| E9 | 2027-01-02 | 29a1b1620b | dev (emulador Android) | 1 passou / 0 falhou / 0 pulou (jornada `03-conectar-outra-ia`, no lote que junta este PR a outros três) | [PR 1259](https://github.com/titsch-guilherme/my-family-pal/pull/1259) |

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
