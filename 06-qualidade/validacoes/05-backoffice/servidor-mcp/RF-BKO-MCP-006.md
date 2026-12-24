---
id: VAL-RF-BKO-MCP-006
status: rascunho
deriva_de: [01-requisitos-funcionais/05-backoffice/capacidades/servidor-mcp/historias-de-usuario]
afeta: [mcp-backoffice]
rf: RF-BKO-MCP-006
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-24
---

# Validação — RF-BKO-MCP-006 Lotes e resultados longos pelo MCP

Requisito: [RF-BKO-MCP-006](../../../../01-requisitos-funcionais/05-backoffice/capacidades/servidor-mcp/historias-de-usuario/README.md#rf-bko-mcp-006--lotes-e-resultados-longos-pelo-mcp) · capacidade `servidor-mcp` · matriz: [RF-BKO-MCP-006](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-BKO-MCP-006` | `90fd4fe6461fcb11` | — |
| Cenário | `Enviar o lote` | `1fd2144c81958f2b` | — |
| Cenário | `Relatório como recurso` | `b5a5636178557c80` | — |
| Cenário | `Resposta grande demais` | `829a157eb2d97742` | — |
| RN | `RN-BKO-MCP-006` | `bf44a08502cac509` | — |
| Contrato | `codigo/contratos/backoffice/admin/commands/AdminExportAuditLog.v1.json` | `2a72b1b6ae234280` | — |
| Contrato | `codigo/contratos/nutrition/admin/queries/AdminGetCatalogBatch.v1.json` | `be8e6b1d19a2e414` | — |
| Contrato | `codigo/contratos/family/admin/queries/AdminGetUserDataExport.v1.json` | `e8dc587e704c1cd3` | — |
| Contrato | `codigo/contratos/nutrition/admin/commands/AdminSubmitCatalogBatch.v1.json` | `6e969458dc5dfc9e` | — |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-BKO-MCP-006` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Enviar o lote | mcp | mockado | `codigo/servicos/mcp-backoffice/tests/mcp.test.ts` | Local (Vitest) | E1 | passou |
| C02 Relatório como recurso | mcp | unitário | `codigo/servicos/mcp-backoffice/tests/domain.test.ts` | Local (Vitest) | E1 | passou |
| C02 Relatório como recurso | mcp | mockado | `codigo/servicos/mcp-backoffice/tests/mcp.test.ts` | Local (Vitest) | E1 | passou |
| C03 Resposta grande demais | mcp | unitário | `codigo/servicos/mcp-backoffice/tests/parity.test.ts` | Local (Vitest) | E1 | passou |
| C03 Resposta grande demais | mcp | mockado | `codigo/servicos/mcp-backoffice/tests/mcp.test.ts` | Local (Vitest) | E1 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-24 | `01b4b239a` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#514; anexos em `06-qualidade/auditorias-de-desenvolvimento/05-backoffice/_local/` |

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

O andamento e o relatório do lote são da API de gestão, simulada aqui.
