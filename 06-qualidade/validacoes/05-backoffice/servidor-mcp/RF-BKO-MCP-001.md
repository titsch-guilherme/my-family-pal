---
id: VAL-RF-BKO-MCP-001
status: rascunho
deriva_de: [01-requisitos-funcionais/05-backoffice/capacidades/servidor-mcp/historias-de-usuario]
afeta: [mcp-backoffice]
rf: RF-BKO-MCP-001
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-24
---

# Validação — RF-BKO-MCP-001 Conectar um cliente MCP com o login do operador

Requisito: [RF-BKO-MCP-001](../../../../01-requisitos-funcionais/05-backoffice/capacidades/servidor-mcp/historias-de-usuario/README.md#rf-bko-mcp-001--conectar-um-cliente-mcp-com-o-login-do-operador) · capacidade `servidor-mcp` · matriz: [RF-BKO-MCP-001](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-BKO-MCP-001` | `094222d789228d08` | — |
| Cenário | `Conectar` | `e19e092fbba31ac5` | — |
| Cenário | `Sem token` | `eaf8d0f950079f12` | — |
| Cenário | `Cliente não cadastrado` | `a410521e09cf073f` | — |
| Cenário | `Token de outro lugar` | `ece98ec180351f09` | — |
| RN | `RN-BKO-MCP-001` | `f5754ca4b61965b4` | — |
| Contrato | `codigo/contratos/backoffice/admin/queries/AdminGetMyOperator.v1.json` | `f4570cad435f61e3` | — |
| Contrato | `codigo/contratos/backoffice/admin/queries/AdminListConnectedClients.v1.json` | `dbe70ef348e4ad3e` | — |
| Tela | `backoffice/Entrar` | `b5ab2be270f00eb6` | — |
| Componente | `Badge` | `ee6d5a9ea892e214` | — |
| Componente | `Banner` | `ccded58ba9b878c6` | — |
| Componente | `Button` | `14619664fcc3d575` | — |
| Componente | `Card` | `45548f5420e11dbb` | — |
| Componente | `Field` | `d52ff7b13a7cc200` | — |
| Componente | `Sheet` | `3bc0c698c67722db` | — |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-BKO-MCP-001` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Conectar | mcp | mockado | `codigo/servicos/mcp-backoffice/tests/sign-in.test.ts` | Local (Vitest) | E2 | passou |
| C02 Sem token | mcp | mockado | `codigo/servicos/mcp-backoffice/tests/sign-in.test.ts` | Local (Vitest) | E2 | passou |
| C03 Cliente não cadastrado | mcp | unitário | `codigo/servicos/mcp-backoffice/tests/sign-in.test.ts` | Local (Vitest) | E2 | passou |
| C03 Cliente não cadastrado | mcp | mockado | `codigo/servicos/mcp-backoffice/tests/sign-in.test.ts` | Local (Vitest) | E2 | passou |
| C04 Token de outro lugar | mcp | unitário | `codigo/servicos/mcp-backoffice/tests/sign-in.test.ts` | Local (Vitest) | E2 | passou |
| C04 Token de outro lugar | mcp | mockado | `codigo/servicos/mcp-backoffice/tests/sign-in.test.ts` | Local (Vitest) | E2 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-24 | `fd43e3171` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#514; anexos em `06-qualidade/auditorias-de-desenvolvimento/05-backoffice/_local/` |
| E2 | 2026-12-24 | `5248f3f6c` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#599; anexos em `06-qualidade/auditorias-de-desenvolvimento/05-backoffice/_local/` |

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

O servidor prova os quatro casos com tokens assinados no teste. Falta a parte do painel (a tela que autoriza o cliente) e a conexão de um cliente real, que vem com a publicação em `dev`.
