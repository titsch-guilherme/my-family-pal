---
id: VAL-RF-IA-MCP-002
status: rascunho
deriva_de: [01-requisitos-funcionais/04-assistente-ia/capacidades/acesso-por-mcp/historias-de-usuario]
afeta: [servico-identidade-familia, mcp-membros, app-android, app-ios, web-app]
rf: RF-IA-MCP-002
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-28
---

# Validação — RF-IA-MCP-002 Conectar um cliente de IA com a conta do app

Requisito: [RF-IA-MCP-002](../../../../01-requisitos-funcionais/04-assistente-ia/capacidades/acesso-por-mcp/historias-de-usuario/README.md#rf-ia-mcp-002--conectar-um-cliente-de-ia-com-a-conta-do-app) · capacidade `acesso-por-mcp` · matriz: [RF-IA-MCP-002](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-IA-MCP-002` | `b9adf236502930df` | — |
| Cenário | `Conectar` | `3357eb2b6673ae14` | — |
| Cenário | `Endereço à mão no app` | `78d622f125c71465` | — |
| Cenário | `Quem não foi liberado não vê a opção` | `9e1a67778c9a8a8e` | — |
| Cenário | `Sem login` | `eb03a4b97eef7bcc` | — |
| Cenário | `Token de outro lugar` | `9202bbd39444e290` | — |
| Cenário | `O token do cliente não abre o resto` | `2724e66d5f2276e2` | — |
| Cenário | `O token não leva dados pessoais` | `c76dd31cfec9e4cf` | — |
| Cenário | `Conta de e-mail e senha` | `4e9a31d2719876d5` | — |
| RN | `RN-IA-MCP-003` | `3b9589c6cb7864e3` | — |
| Contrato | `codigo/contratos/family/queries/GetMyMcpAccess.v1.json` | `77420748965e4257` | — |
| Tela | `assistente-ia/ConexaoMcp` | `5252676fd158b6df` | — |
| Tela | `assistente-ia/HistoricoConversas` | `05bfe4559bffbaff` | — |
| Componente | `ActionDock` | `d67f7589857e9fd0` | — |
| Componente | `Banner` | `ccded58ba9b878c6` | — |
| Componente | `Button` | `14619664fcc3d575` | — |
| Componente | `Card` | `45548f5420e11dbb` | — |
| Componente | `EmptyState` | `e81b481a75b072a7` | — |
| Componente | `Field` | `d52ff7b13a7cc200` | — |
| Componente | `IconButton` | `9f61e15a74322502` | — |
| Componente | `ListItem` | `e28783b7588ad6d2` | — |
| Componente | `NavigationRail` | `6018bfc482d1154d` | — |
| Componente | `Snackbar` | `4043294fb5739ed8` | — |
| Componente | `TabBar` | `09a5d97222cbf08e` | — |
| Componente | `TopBar` | `b587f4f3dccd38b7` | — |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-IA-MCP-002` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Conectar | id-fam | N/A | N/A — sem caso neste componente (tabela de casos de teste do RF) | — | — | N/A |
| C01 Conectar | mcp-mem | mockado | `codigo/servicos/mcp-membros/tests/sign-in.test.ts` | CI ci-mcp-membros | E3 | passou |
| C01 Conectar | mcp-mem | E2E | `codigo/e2e-channels/journeys/04-assistente-ia/01-conectar-e-perder-o-acesso.spec.mjs` | dev (cliente MCP de teste) | E9 | passou |
| C01 Conectar | web | N/A | N/A — sem caso neste componente (tabela de casos de teste do RF) | — | — | N/A |
| C01 Conectar | and | N/A | N/A — sem caso neste componente (tabela de casos de teste do RF) | — | — | N/A |
| C02 Endereço à mão no app | id-fam | N/A | N/A — sem caso neste componente (tabela de casos de teste do RF) | — | — | N/A |
| C02 Endereço à mão no app | ios | mockado | N/A — componente ainda sem código | — | — | pendente |
| C02 Endereço à mão no app | web | mockado | `codigo/apps/web-app/modules/assistant/tests/mcp.test.tsx` | Local (Vitest) | E4 | passou |
| C02 Endereço à mão no app | mcp-mem | N/A | N/A — sem caso neste componente (tabela de casos de teste do RF) | — | — | N/A |
| C03 Quem não foi liberado não vê a opção | id-fam | N/A | N/A — sem caso neste componente (tabela de casos de teste do RF) | — | — | N/A |
| C03 Quem não foi liberado não vê a opção | ios | mockado | N/A — componente ainda sem código | — | — | pendente |
| C03 Quem não foi liberado não vê a opção | web | mockado | `codigo/apps/web-app/modules/assistant/tests/mcp.test.tsx` | Local (Vitest) | E4 | passou |
| C03 Quem não foi liberado não vê a opção | web | E2E | `codigo/e2e-web/journeys/04-assistente-ia/03-conectar-outra-ia.spec.mjs` | dev (Playwright) | E7 | passou |
| C03 Quem não foi liberado não vê a opção | mcp-mem | N/A | N/A — sem caso neste componente (tabela de casos de teste do RF) | — | — | N/A |
| C04 Sem login | id-fam | N/A | N/A — sem caso neste componente (tabela de casos de teste do RF) | — | — | N/A |
| C04 Sem login | mcp-mem | mockado | `codigo/servicos/mcp-membros/tests/sign-in.test.ts` | CI ci-mcp-membros | E3 | passou |
| C04 Sem login | mcp-mem | E2E | `codigo/e2e-channels/journeys/04-assistente-ia/01-conectar-e-perder-o-acesso.spec.mjs` | dev (cliente MCP de teste) | E9 | passou |
| C04 Sem login | web | N/A | N/A — sem caso neste componente (tabela de casos de teste do RF) | — | — | N/A |
| C04 Sem login | and | N/A | N/A — sem caso neste componente (tabela de casos de teste do RF) | — | — | N/A |
| C05 Qualquer cliente de IA | id-fam | N/A | N/A — sem caso neste componente (tabela de casos de teste do RF) | — | — | N/A |
| C05 Qualquer cliente de IA | mcp-mem | unitário | `codigo/servicos/mcp-membros/tests/sign-in.test.ts` | CI ci-mcp-membros | E8 | passou |
| C05 Qualquer cliente de IA | mcp-mem | mockado | `codigo/servicos/mcp-membros/tests/sign-in.test.ts` | CI ci-mcp-membros | E8 | passou |
| C05 Qualquer cliente de IA | mcp-mem | E2E | N/A — jornada `01-conectar-e-perder-o-acesso` já escrita; roda em `dev` depois da publicação | dev (cliente MCP de teste) | — | pendente |
| C05 Qualquer cliente de IA | web | N/A | N/A — sem caso neste componente (tabela de casos de teste do RF) | — | — | N/A |
| C05 Qualquer cliente de IA | and | N/A | N/A — sem caso neste componente (tabela de casos de teste do RF) | — | — | N/A |
| C06 Token de outro lugar | id-fam | N/A | N/A — sem caso neste componente (tabela de casos de teste do RF) | — | — | N/A |
| C06 Token de outro lugar | mcp-mem | unitário | `codigo/servicos/mcp-membros/tests/sign-in.test.ts` | CI ci-mcp-membros | E3 | passou |
| C06 Token de outro lugar | mcp-mem | mockado | `codigo/servicos/mcp-membros/tests/sign-in.test.ts` | CI ci-mcp-membros | E3 | passou |
| C06 Token de outro lugar | mcp-mem | E2E | `codigo/e2e-channels/journeys/04-assistente-ia/01-conectar-e-perder-o-acesso.spec.mjs` | dev (cliente MCP de teste) | E9 | passou |
| C06 Token de outro lugar | web | N/A | N/A — sem caso neste componente (tabela de casos de teste do RF) | — | — | N/A |
| C06 Token de outro lugar | and | N/A | N/A — sem caso neste componente (tabela de casos de teste do RF) | — | — | N/A |
| C07 O token do cliente não abre o resto | id-fam | mockado (serviço com repositório em memória) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/query-side/tests/rf-ia-mcp-002.test.ts` | CI ci-servicos | E1 | passou |
| C07 O token do cliente não abre o resto | mcp-mem | E2E | `codigo/e2e-channels/journeys/04-assistente-ia/01-conectar-e-perder-o-acesso.spec.mjs` | dev (cliente MCP de teste) | E9 | passou |
| C07 O token do cliente não abre o resto | web | N/A | N/A — sem caso neste componente (tabela de casos de teste do RF) | — | — | N/A |
| C07 O token do cliente não abre o resto | and | N/A | N/A — sem caso neste componente (tabela de casos de teste do RF) | — | — | N/A |
| C08 O token não leva dados pessoais | id-fam | unitário | `codigo/servicos/servicos-cqrs/servico-identidade-familia/query-side/tests/rf-ia-mcp-002.test.ts` | CI ci-servicos | E1 | passou |
| C08 O token não leva dados pessoais | mcp-mem | E2E | `codigo/e2e-channels/journeys/04-assistente-ia/01-conectar-e-perder-o-acesso.spec.mjs` | dev (cliente MCP de teste) | E9 | passou |
| C08 O token não leva dados pessoais | web | N/A | N/A — sem caso neste componente (tabela de casos de teste do RF) | — | — | N/A |
| C08 O token não leva dados pessoais | and | N/A | N/A — sem caso neste componente (tabela de casos de teste do RF) | — | — | N/A |
| C09 Conta de e-mail e senha | id-fam | unitário | `codigo/servicos/servicos-cqrs/servico-identidade-familia/query-side/tests/rf-ia-mcp-002.test.ts` | CI ci-servicos | E1 | passou |
| C09 Conta de e-mail e senha | mcp-mem | mockado | `codigo/servicos/mcp-membros/tests/access.test.ts` | CI ci-mcp-membros | E3 | passou |
| C09 Conta de e-mail e senha | web | N/A | N/A — sem caso neste componente (tabela de casos de teste do RF) | — | — | N/A |
| C09 Conta de e-mail e senha | and | N/A | N/A — sem caso neste componente (tabela de casos de teste do RF) | — | — | N/A |
| C02 Endereço à mão no app | and | mockado (Compose + Robolectric) | `codigo/apps/app-android/feature/assistant/src/test/kotlin/com/myfamilypal/feature/assistant/ConversationsTest.kt` | Local (JVM, Gradle) | E10 | passou |
| C03 Quem não foi liberado não vê a opção | and | mockado (Compose + Robolectric) | `codigo/apps/app-android/feature/assistant/src/test/kotlin/com/myfamilypal/feature/assistant/ConversationsTest.kt` | Local (JVM, Gradle) | E10 | passou |
| C03 Quem não foi liberado não vê a opção | and | E2E caixa preta (Maestro, contra dev) | `codigo/e2e-mobile/flows/04-assistente-ia/03-conectar-outra-ia.yaml` | dev | E11 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-28 | d5f22276b | Local Node 22 | 171 passou / 0 falhou / 0 pulou (leitura da identidade); 243 passou / 0 falhou / 15 pulou (infra) | PR #965 |
| E2 | 2026-12-28 | e6e67385c | Local Node 24 | 83 passou / 0 falhou / 0 pulou (servidor do MCP) | [PR 967](https://github.com/titsch-guilherme/my-family-pal/pull/967) |
| E3 | 2026-12-28 | 16fa238ba | Local Node 24 | 84 passou / 0 falhou / 0 pulou (servidor do MCP) | [PR 967](https://github.com/titsch-guilherme/my-family-pal/pull/967) |
| E4 | 2026-12-28 | 18fe53f4e | Local (Vitest) | 251 passou / 0 falhou / 0 pulou (web, módulo do assistente) | PR das telas web do MCP, a abrir |
| E5 | 2026-12-28 | f33399f6e | dev (cliente MCP de teste) | 1 passou / 0 falhou / 0 pulou (jornada `01-conectar-e-perder-o-acesso`) | [PR 992](https://github.com/titsch-guilherme/my-family-pal/pull/992) |
| E6 | 2026-12-28 | 82b6515bc | dev (cliente MCP de teste) | 1 passou / 0 falhou / 0 pulou (jornada `01-conectar-e-perder-o-acesso`) | [PR 992](https://github.com/titsch-guilherme/my-family-pal/pull/992) |
| E7 | 2026-12-28 | f4ef2e225 | dev (Playwright) | 1 passou / 0 falhou / 0 pulou (jornada `03-conectar-outra-ia`) | [PR 996](https://github.com/titsch-guilherme/my-family-pal/pull/996) |
| E8 | 2026-12-28 | 7c97d8f48 | Local Node 24 | 502 passou / 0 falhou / 0 pulou (serviço de identidade e família); 121 passou / 0 falhou / 0 pulou (servidor do MCP); 441 passou / 0 falhou / 0 pulou (web, assistente e Início) | [PR 1025](https://github.com/titsch-guilherme/my-family-pal/pull/1025) |
| E9 | 2026-12-30 | 08fdcb6a1 | dev (cliente MCP de teste) | 1 passou / 0 falhou / 0 pulou (jornada `01-conectar-e-perder-o-acesso`) | [PR 1026](https://github.com/titsch-guilherme/my-family-pal/pull/1026), publicado em `dev` no f402c29c1 |
| E10 | 2027-01-02 | `51476f83` | Local (JVM, Gradle) | passou | [PR 1259](https://github.com/titsch-guilherme/my-family-pal/pull/1259); anexos em `06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/_local/` |
| E11 | 2027-01-02 | 29a1b1620b | dev (emulador Android) | 1 passou / 0 falhou / 0 pulou (jornada `03-conectar-outra-ia`, no lote que junta este PR a outros três) | [PR 1259](https://github.com/titsch-guilherme/my-family-pal/pull/1259) |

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
| C05 Cliente fora da lista | 2026-12-28 | r26 (`DEC-2459`) | E6 | passou |

## 6. Desvios e observações

- O primeiro PR traz só o login: o cliente de IA no pool das famílias e o token sem dados pessoais. O segundo traz o servidor (C01, C04, C05, C06 e C09 no `mcp-mem`). As telas e o E2E entram nos próximos.
- C05: até a r26 era "Cliente fora da lista". Agora qualquer cliente se cadastra sozinho (`ADR-0093`); o pool que liga o cadastro tem teste em `codigo/infra/test/member-mcp-login.test.ts`, e a jornada em `dev` cadastra um cliente e confere que, sem PKCE, o Cognito mostra a página de login e recusa quando a pessoa entra, sem emitir código. A volta pela conta Google sem PKCE também é recusada (`invalid_request`, sem código), conferida à mão pelo Guilherme em `dev` em 2026-12-30; a jornada só usa e-mail e senha.
- C08: o token ainda leva o `username` do Cognito, que não pode ser tirado (`DEC-2450`). O que o evento do gatilho traz para o cliente que se cadastra só se confirma em `dev`, na conexão e na renovação.
- Web: a tela é provada com o serviço simulado. As jornadas contra `dev` esperam o serviço responder `GetMyMcpAccess`.
- `prod`, à mão: em 2026-12-31 o MCP aberto a qualquer cliente foi publicado (`deploy-prod` 52876267393, `1763e7961`; conferências automáticas passaram), e às 02:48 UTC o Guilherme conectou um cliente de IA com a própria conta. Ele não disse qual; em `dev`, Claude e Muse foram conferidos em 2026-12-30.
