---
id: VAL-RF-IA-MCP-010
status: rascunho
deriva_de: [01-requisitos-funcionais/04-assistente-ia/capacidades/acesso-por-mcp/historias-de-usuario]
afeta: []
rf: RF-IA-MCP-010
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2027-01-02
---

# Validação — RF-IA-MCP-010 Permitir cada cliente de IA na primeira conexão

Requisito: [RF-IA-MCP-010](../../../../01-requisitos-funcionais/04-assistente-ia/capacidades/acesso-por-mcp/historias-de-usuario/README.md#rf-ia-mcp-010--permitir-cada-cliente-de-ia-na-primeira-conexão) · capacidade `acesso-por-mcp` · matriz: [RF-IA-MCP-010](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-IA-MCP-010` | `fbfc37ca8bac7e0e` | — |
| Cenário | `Primeira conexão sem atrito` | `5da66dccb42e32da` | — |
| Cenário | `Aviso no Início` | `11f696941771efa4` | — |
| Cenário | `Período terminado` | `9ab49f844eabcdbf` | — |
| Cenário | `Permitir` | `44e1c9ea89ba98f0` | — |
| Cenário | `Recusar` | `f8d52e0d42fe4f8a` | — |
| Cenário | `Só na primeira vez` | `c99b6f931dc707f5` | — |
| Cenário | `Pedido vencido` | `4ba895d179207078` | — |
| RN | `RN-IA-MCP-013` | `8756a7d8aed5bc75` | — |
| Tela | `assistente-ia/ConexaoMcp` | `a363874904e08d73` | — |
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

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-IA-MCP-010` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Primeira conexão sem atrito | id-fam | unitário | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-ia-mcp-access.test.ts` | CI ci-servicos | E2 | passou |
| C01 Primeira conexão sem atrito | mcp-mem | mockado | `codigo/servicos/mcp-membros/tests/sign-in.test.ts` | CI ci-mcp-membros | E2 | passou |
| C01 Primeira conexão sem atrito | mcp-mem | E2E | N/A — jornada `01-conectar-e-perder-o-acesso` já escrita; roda em `dev` depois da publicação | dev (cliente MCP de teste) | — | pendente |
| C01 Primeira conexão sem atrito | web | mockado | `codigo/apps/web-app/modules/assistant/tests/mcp.test.tsx` | Local (Vitest) | E5 | passou |
| C01 Primeira conexão sem atrito | ios | mockado | N/A — ainda não implementado neste componente | — | — | pendente |
| C02 Aviso no Início | id-fam | N/A | N/A — sem caso neste componente (tabela de casos de teste do RF) | — | — | N/A |
| C02 Aviso no Início | mcp-mem | N/A | N/A — sem caso neste componente (tabela de casos de teste do RF) | — | — | N/A |
| C02 Aviso no Início | web | mockado | `codigo/apps/web-app/modules/home/tests/inicio-tela.test.tsx` | Local (Vitest) | E1 | passou |
| C02 Aviso no Início | web | E2E caixa preta (Playwright, contra dev) | `codigo/e2e-web/journeys/04-assistente-ia/05-permitir-outra-ia.spec.mjs` | dev | E8 | passou |
| C02 Aviso no Início | ios | mockado | N/A — ainda não implementado neste componente | — | — | pendente |
| C03 Período terminado | id-fam | unitário | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-ia-mcp-access.test.ts` | CI ci-servicos | E2 | passou |
| C03 Período terminado | mcp-mem | mockado | `codigo/servicos/mcp-membros/tests/access.test.ts` | CI ci-mcp-membros | E2 | passou |
| C03 Período terminado | web | mockado | `codigo/apps/web-app/modules/assistant/tests/mcp.test.tsx` | Local (Vitest) | E5 | passou |
| C03 Período terminado | ios | mockado | N/A — ainda não implementado neste componente | — | — | pendente |
| C04 Permitir | id-fam | unitário | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-ia-mcp-access.test.ts` | CI ci-servicos | E2 | passou |
| C04 Permitir | mcp-mem | E2E | N/A — jornada `01-conectar-e-perder-o-acesso` já escrita; roda em `dev` depois da publicação | dev (cliente MCP de teste) | — | pendente |
| C04 Permitir | web | mockado | `codigo/apps/web-app/modules/assistant/tests/mcp.test.tsx` | Local (Vitest) | E5 | passou |
| C04 Permitir | web | E2E caixa preta (Playwright, contra dev) | `codigo/e2e-web/journeys/04-assistente-ia/05-permitir-outra-ia.spec.mjs` | dev | E8 | passou |
| C04 Permitir | ios | mockado | N/A — ainda não implementado neste componente | — | — | pendente |
| C05 Recusar | id-fam | unitário | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-ia-mcp-access.test.ts` | CI ci-servicos | E2 | passou |
| C05 Recusar | mcp-mem | E2E | N/A — jornada `01-conectar-e-perder-o-acesso` já escrita; roda em `dev` depois da publicação | dev (cliente MCP de teste) | — | pendente |
| C05 Recusar | web | mockado | `codigo/apps/web-app/modules/assistant/tests/mcp.test.tsx` | Local (Vitest) | E5 | passou |
| C05 Recusar | web | E2E caixa preta (Playwright, contra dev) | `codigo/e2e-web/journeys/04-assistente-ia/05-permitir-outra-ia.spec.mjs` | dev | E8 | passou |
| C05 Recusar | ios | mockado | N/A — ainda não implementado neste componente | — | — | pendente |
| C06 Só na primeira vez | id-fam | unitário | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-ia-mcp-access.test.ts` | CI ci-servicos | E2 | passou |
| C06 Só na primeira vez | mcp-mem | E2E | N/A — jornada `01-conectar-e-perder-o-acesso` já escrita; roda em `dev` depois da publicação | dev (cliente MCP de teste) | — | pendente |
| C06 Só na primeira vez | web | N/A | N/A — sem caso neste componente (tabela de casos de teste do RF) | — | — | N/A |
| C06 Só na primeira vez | and | N/A | N/A — sem caso neste componente (tabela de casos de teste do RF) | — | — | N/A |
| C06 Só na primeira vez | ios | N/A | N/A — sem caso neste componente (tabela de casos de teste do RF) | — | — | N/A |
| C07 Pedido vencido | id-fam | unitário | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-ia-mcp-access.test.ts` | CI ci-servicos | E2 | passou |
| C07 Pedido vencido | mcp-mem | N/A | N/A — sem caso neste componente (tabela de casos de teste do RF) | — | — | N/A |
| C07 Pedido vencido | web | N/A | N/A — sem caso neste componente (tabela de casos de teste do RF) | — | — | N/A |
| C07 Pedido vencido | and | N/A | N/A — sem caso neste componente (tabela de casos de teste do RF) | — | — | N/A |
| C07 Pedido vencido | ios | N/A | N/A — sem caso neste componente (tabela de casos de teste do RF) | — | — | N/A |
| C01 Primeira conexão sem atrito | and | mockado (Compose + Robolectric) | `codigo/apps/app-android/feature/assistant/src/test/kotlin/com/myfamilypal/feature/assistant/McpTest.kt` | Local (JVM, Gradle) | E6 | passou |
| C02 Aviso no Início | and | mockado (Compose + Robolectric) | `codigo/apps/app-android/feature/home/src/test/kotlin/com/myfamilypal/feature/home/HomeScreenTest.kt` | Local (JVM, Gradle) | E6 | passou |
| C03 Período terminado | and | mockado (Compose + Robolectric) | `codigo/apps/app-android/feature/assistant/src/test/kotlin/com/myfamilypal/feature/assistant/McpTest.kt` | Local (JVM, Gradle) | E6 | passou |
| C04 Permitir | and | mockado (Compose + Robolectric) | `codigo/apps/app-android/feature/assistant/src/test/kotlin/com/myfamilypal/feature/assistant/McpTest.kt` | Local (JVM, Gradle) | E6 | passou |
| C05 Recusar | and | mockado (Compose + Robolectric) | `codigo/apps/app-android/feature/assistant/src/test/kotlin/com/myfamilypal/feature/assistant/HttpMcpGatewayTest.kt` | Local (JVM, Gradle) | E6 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-28 | 7c97d8f48 | Local Node 24 | 502 passou / 0 falhou / 0 pulou (serviço de identidade e família); 121 passou / 0 falhou / 0 pulou (servidor do MCP); 441 passou / 0 falhou / 0 pulou (web, assistente e Início) | [PR 1025](https://github.com/titsch-guilherme/my-family-pal/pull/1025) |
| E2 | 2026-12-28 | e282c9221 | Local Node 24 | 503 passou / 0 falhou / 0 pulou (serviço de identidade e família); 121 passou / 0 falhou / 0 pulou (servidor do MCP) | [PR 1025](https://github.com/titsch-guilherme/my-family-pal/pull/1025) |
| E3 | 2026-12-30 | 08fdcb6a1 | dev (cliente MCP de teste) | 1 passou / 0 falhou / 0 pulou (jornada `01-conectar-e-perder-o-acesso`) | [PR 1026](https://github.com/titsch-guilherme/my-family-pal/pull/1026), publicado em `dev` no f402c29c1 |
| E4 | 2027-01-02 | dd4e3ac5d4 | Local Node 24 | 277 passou / 0 falhou / 0 pulou (web, assistente); 16 capturas de 4 estados do pedido no Chromium | [PR 1260](https://github.com/titsch-guilherme/my-family-pal/pull/1260) |
| E5 | 2027-01-02 | fd0333dd94 | Local Node 22 | 280 passou / 0 falhou / 0 pulou (web, assistente); 16 capturas de 4 estados do pedido no Chromium | [PR 1264](https://github.com/titsch-guilherme/my-family-pal/pull/1264) |
| E6 | 2027-01-02 | `51476f83` | Local (JVM, Gradle) | passou | [PR 1259](https://github.com/titsch-guilherme/my-family-pal/pull/1259); anexos em `06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/_local/` |
| E7 | 2027-01-02 | `36e1627961` | dev, Chromium (Playwright) e cliente MCP de teste, a partir da nuvem | 1 passou / 0 falhou / 0 pulou: jornada `05-permitir-outra-ia` (uma conta de teste, dois navegadores, dois apps), com a main em dev no 00e9346073 | [PR 1299](https://github.com/titsch-guilherme/my-family-pal/pull/1299) |
| E8 | 2027-01-02 | `6870435547` | dev | passou | PR titsch-guilherme/my-family-pal#@PR@; jornada 04/05 do site, com os serviços de dev em `7181696608`. A chamada do app recusado recebe 401 também quando a renovação do acesso dele ainda passou |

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

- As telas do web foram comparadas com o protótipo aprovado: 40 capturas da `ConexaoMcp`, a menor com 98,9%.
- O E2E do servidor já está na jornada `01-conectar-e-perder-o-acesso` e passou em `dev` em 2026-12-30. O do web (C02, C04 e C05) é a jornada `04/05`.
- O nome é o que o cliente informou no cadastro; o cliente de teste aparece como `mcp-e2e`, sem site.
- `prod`, à mão: em 2026-12-31 o MCP aberto a qualquer cliente foi publicado (`deploy-prod` 52876267393, `1763e7961`; conferências automáticas passaram), e às 02:48 UTC o Guilherme conectou um cliente de IA com a própria conta. Ele não disse qual; em `dev`, Claude e Muse foram conferidos em 2026-12-30.
