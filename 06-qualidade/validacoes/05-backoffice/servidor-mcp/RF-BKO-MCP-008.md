---
id: VAL-RF-BKO-MCP-008
status: rascunho
deriva_de: [01-requisitos-funcionais/05-backoffice/capacidades/servidor-mcp/historias-de-usuario]
afeta: [mcp-backoffice]
rf: RF-BKO-MCP-008
status_teste: automatizado   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-28
---

# Validação — RF-BKO-MCP-008 Erros e limites claros para o cliente

Requisito: [RF-BKO-MCP-008](../../../../01-requisitos-funcionais/05-backoffice/capacidades/servidor-mcp/historias-de-usuario/README.md#rf-bko-mcp-008--erros-e-limites-claros-para-o-cliente) · capacidade `servidor-mcp` · matriz: [RF-BKO-MCP-008](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-BKO-MCP-008` | `d3b767fc686366b8` | E2 |
| Cenário | `Regra do domínio` | `052e491ddaebf543` | E2 |
| Cenário | `Limite` | `9f3376a87884f2c1` | E2 |
| Cenário | `Conteúdo vindo dos dados não é instrução` | `ef481dec71961473` | E2 |
| RN | `RN-BKO-MCP-008` | `6d5894cbdcd6ddc5` | E2 |
| Contrato | `codigo/contratos/family/admin/commands/AdminBlockUser.v1.json` | `38f7f1ff500aaa9f` | E2 |
| Contrato | `codigo/contratos/family/admin/queries/AdminGetFamily.v1.json` | `ff9af9b99ce8adbe` | E2 |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-BKO-MCP-008` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Regra do domínio | mcp | unitário | `codigo/servicos/mcp-backoffice/tests/domain.test.ts` | Local (Vitest) | E2 | passou |
| C01 Regra do domínio | mcp | mockado | `codigo/servicos/mcp-backoffice/tests/mcp.test.ts` | Local (Vitest) | E2 | passou |
| C02 Limite | mcp | unitário | `codigo/servicos/mcp-backoffice/tests/domain.test.ts` | Local (Vitest) | E2 | passou |
| C02 Limite | mcp | mockado | `codigo/servicos/mcp-backoffice/tests/mcp.test.ts` | Local (Vitest) | E2 | passou |
| C03 Conteúdo vindo dos dados não é instrução | mcp | unitário | `codigo/servicos/mcp-backoffice/tests/domain.test.ts` | Local (Vitest) | E2 | passou |
| C03 Conteúdo vindo dos dados não é instrução | mcp | mockado | `codigo/servicos/mcp-backoffice/tests/mcp.test.ts` | Local (Vitest) | E2 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-24 | `fd43e3171` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#514; anexos em `06-qualidade/auditorias-de-desenvolvimento/05-backoffice/_local/` |
| E2 | 2026-12-28 | `84a06b742c61cc12425d003aec51c46caa195752` | Local (Vitest) | passou | PR do fechamento do MCP do backoffice: todos os casos fora do E2E; anexos em `06-qualidade/auditorias-de-desenvolvimento/05-backoffice/_local/` |

## 3. RNF verificados junto

| RNF | Como foi verificado | Execução | Resultado |
|---|---|---|---|

## 4. Revalidações

Uma linha por rodada, escrita pelo `validacao.py revalidar` (`V1` = validação inicial).

| Rodada | Data | Artefatos alterados | Critérios reexecutados | Sem impacto (motivo) | Execução |
|---|---|---|---|---|---|
| V1 | 2026-12-28 | validação inicial | C01, C02, C03 | — | E2 |

## 5. Critérios retirados

Cenários removidos da história. A linha sai da tabela 1 e fica aqui com a última prova.

| Critério retirado | Retirado em | Rodada | Última execução | Resultado |
|---|---|---|---|---|

## 6. Desvios e observações

O limite de 20 chamadas por segundo é contado em cada instância do servidor (DEC-1461).
