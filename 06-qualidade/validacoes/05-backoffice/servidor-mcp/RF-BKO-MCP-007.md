---
id: VAL-RF-BKO-MCP-007
status: rascunho
deriva_de: [01-requisitos-funcionais/05-backoffice/capacidades/servidor-mcp/historias-de-usuario]
afeta: []
rf: RF-BKO-MCP-007
status_teste: verificado em dev   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-28
---

# Validação — RF-BKO-MCP-007 Ver e desconectar clientes MCP

Requisito: [RF-BKO-MCP-007](../../../../01-requisitos-funcionais/05-backoffice/capacidades/servidor-mcp/historias-de-usuario/README.md#rf-bko-mcp-007--ver-e-desconectar-clientes-mcp) · capacidade `servidor-mcp` · matriz: [RF-BKO-MCP-007](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-BKO-MCP-007` | `2193bcdd91e08529` | E3 |
| Cenário | `Lista de clientes` | `f68783f6bf14fa10` | E3 |
| Cenário | `Desconectar` | `786d13c7686f8753` | E3 |
| Cenário | `Desconectar de outro operador` | `28ca9dc39cfb6885` | E3 |
| RN | `RN-BKO-MCP-007` | `ecd2cbae69df3c42` | E3 |
| Contrato | `codigo/contratos/backoffice/admin/commands/AdminDeactivateOperator.v1.json` | `b8f15275bbbf6ed0` | E3 |
| Contrato | `codigo/contratos/backoffice/admin/queries/AdminListConnectedClients.v1.json` | `460ee2468ed7cbae` | E3 |
| Contrato | `codigo/contratos/backoffice/admin/commands/AdminRevokeConnectedClient.v1.json` | `d090203a90734ab6` | E3 |
| Tela | `backoffice/MinhaConta` | `595927a004b0187a` | E3 |
| Tela | `backoffice/Operadores` | `6bb4d88ee2f47abd` | E3 |
| Componente | `Avatar` | `6401c9f0d21fa338` | E3 |
| Componente | `Badge` | `ee6d5a9ea892e214` | E3 |
| Componente | `Button` | `14619664fcc3d575` | E3 |
| Componente | `Card` | `45548f5420e11dbb` | E3 |
| Componente | `Checkbox` | `ea5728feccf3b51b` | E3 |
| Componente | `DataTable` | `37cd167958beaa19` | E3 |
| Componente | `Field` | `d52ff7b13a7cc200` | E3 |
| Componente | `NavigationRail` | `6018bfc482d1154d` | E3 |
| Componente | `SegmentedControl` | `7abe6fd2d73d2460` | E3 |
| Componente | `Sheet` | `3bc0c698c67722db` | E3 |
| Componente | `Snackbar` | `4043294fb5739ed8` | E3 |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-BKO-MCP-007` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Lista de clientes | admin | mockado | `codigo/apps/web-admin-app/tests/account.test.tsx` | Local (Vitest) | E3 | passou |
| C01 Lista de clientes | mcp | — | N/A — a lista é a página do painel; no MCP, `list_connected_clients` é uma ferramenta como as outras (RF-BKO-MCP-002) | — | — | — |
| C01 Lista de clientes | admin | E2E | `codigo/e2e-web/journeys/05-backoffice/04-cliente-mcp.spec.mjs` | dev (Playwright) | E2 | passou |
| C02 Desconectar | admin | mockado | `codigo/apps/web-admin-app/tests/account.test.tsx` | Local (Vitest) | E3 | passou |
| C02 Desconectar | mcp | mockado | `codigo/servicos/mcp-backoffice/tests/mcp.test.ts` | Local (Vitest) | E3 | passou |
| C02 Desconectar | mcp | unitário | `codigo/servicos/mcp-backoffice/tests/domain.test.ts` | Local (Vitest) | E3 | passou |
| C02 Desconectar | admin | E2E | `codigo/e2e-web/journeys/05-backoffice/04-cliente-mcp.spec.mjs` | dev (Playwright) | E2 | passou |
| C03 Desconectar de outro operador | admin | — | N/A — desativar é do RF-BKO-ACESSO-006 C03; aqui o caso é o efeito no cliente MCP | — | — | — |
| C03 Desconectar de outro operador | mcp | mockado | `codigo/servicos/mcp-backoffice/tests/mcp.test.ts` | Local (Vitest) | E3 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-25 | `4995aebfa` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#657; anexos em `06-qualidade/auditorias-de-desenvolvimento/05-backoffice/_local/` |
| E2 | 2026-12-28 | `17a748f1443ee6cae3cbb6c8efb56aaa63a8a707` | dev (Playwright, deploy de `7ef8f29bb`) | passou | PR da jornada do cliente MCP: `04-cliente-mcp`, com o cliente oficial do MCP e o Cognito real; cobre C01 e C02 |
| E3 | 2026-12-28 | `84a06b742c61cc12425d003aec51c46caa195752` | Local (Vitest) | passou | PR do fechamento do MCP do backoffice: todos os casos fora do E2E; anexos em `06-qualidade/auditorias-de-desenvolvimento/05-backoffice/_local/` |

## 3. RNF verificados junto

| RNF | Como foi verificado | Execução | Resultado |
|---|---|---|---|

## 4. Revalidações

Uma linha por rodada, escrita pelo `validacao.py revalidar` (`V1` = validação inicial).

| Rodada | Data | Artefatos alterados | Critérios reexecutados | Sem impacto (motivo) | Execução |
|---|---|---|---|---|---|
| V1 | 2026-12-28 | validação inicial | C01, C02, C03 | — | E3 |

## 5. Critérios retirados

Cenários removidos da história. A linha sai da tabela 1 e fica aqui com a última prova.

| Critério retirado | Retirado em | Rodada | Última execução | Resultado |
|---|---|---|---|---|

## 6. Desvios e observações

A recusa do login desconectado é da API de gestão (`@mfp/admin-kit`), a mesma para todos os serviços (`DEC-1465`). A aba "Clientes MCP e API" de Operadores revoga de uma vez todos os logins abertos num cliente. Provado em `dev` com um cliente real: depois de "Desconectar", a chamada seguinte é recusada e o painel continua (E2).
