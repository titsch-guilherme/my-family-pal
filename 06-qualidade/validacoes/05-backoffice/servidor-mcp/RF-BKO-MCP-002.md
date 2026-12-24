---
id: VAL-RF-BKO-MCP-002
status: rascunho
deriva_de: [01-requisitos-funcionais/05-backoffice/capacidades/servidor-mcp/historias-de-usuario]
afeta: [mcp-backoffice]
rf: RF-BKO-MCP-002
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-24
---

# Validação — RF-BKO-MCP-002 Toda operação do backoffice é uma ferramenta

Requisito: [RF-BKO-MCP-002](../../../../01-requisitos-funcionais/05-backoffice/capacidades/servidor-mcp/historias-de-usuario/README.md#rf-bko-mcp-002--toda-operação-do-backoffice-é-uma-ferramenta) · capacidade `servidor-mcp` · matriz: [RF-BKO-MCP-002](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-BKO-MCP-002` | `e2f941d9137ea4ca` | — |
| Cenário | `Paridade` | `3230cf108f5eb8a0` | — |
| Cenário | `Operação nova sem ferramenta` | `9389e547276833c8` | — |
| Cenário | `Mesma regra, mesmo resultado` | `aec7f4f4afbdf31d` | — |
| RN | `RN-BKO-MCP-002` | `5f7fd4733a03a2a2` | — |
| Contrato | `codigo/contratos/family/admin/commands/AdminBlockUser.v1.json` | `38f7f1ff500aaa9f` | — |
| Contrato | `codigo/contratos/family/admin/queries/AdminGetFamily.v1.json` | `57b3849641f9b124` | — |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-BKO-MCP-002` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Paridade | mcp | unitário | `codigo/servicos/mcp-backoffice/tests/parity.test.ts` | Local (Vitest) | E1 | passou |
| C02 Operação nova sem ferramenta | mcp | unitário | `codigo/servicos/mcp-backoffice/tests/parity.test.ts` | Local (Vitest) | E1 | passou |
| C03 Mesma regra, mesmo resultado | mcp | mockado | `codigo/servicos/mcp-backoffice/tests/mcp.test.ts` | Local (Vitest) | E1 | passou |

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

A paridade compara a pasta dos contratos com as ferramentas. O C03 confere a rota e o token da chamada; a trilha com o canal `mcp` é da API de gestão.
