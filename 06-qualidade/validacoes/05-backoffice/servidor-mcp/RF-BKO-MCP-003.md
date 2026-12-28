---
id: VAL-RF-BKO-MCP-003
status: rascunho
deriva_de: [01-requisitos-funcionais/05-backoffice/capacidades/servidor-mcp/historias-de-usuario]
afeta: [mcp-backoffice]
rf: RF-BKO-MCP-003
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-28
---

# Validação — RF-BKO-MCP-003 Ferramentas conforme o papel

Requisito: [RF-BKO-MCP-003](../../../../01-requisitos-funcionais/05-backoffice/capacidades/servidor-mcp/historias-de-usuario/README.md#rf-bko-mcp-003--ferramentas-conforme-o-papel) · capacidade `servidor-mcp` · matriz: [RF-BKO-MCP-003](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-BKO-MCP-003` | `e8337c1efe5f580b` | — |
| Cenário | `Lista por papel` | `cf40b653ee37580b` | — |
| Cenário | `Chamada fora do papel` | `f4302d1b50de0252` | — |
| Cenário | `Papel muda` | `6d8d3fbd57f31906` | — |
| RN | `RN-BKO-MCP-003` | `e1f0721735816482` | — |
| Contrato | `codigo/contratos/backoffice/admin/queries/AdminGetMyOperator.v1.json` | `f4570cad435f61e3` | — |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-BKO-MCP-003` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Lista por papel | mcp | mockado | `codigo/servicos/mcp-backoffice/tests/mcp.test.ts` | Local (Vitest) | E3 | passou |
| C01 Lista por papel | mcp | E2E | `codigo/e2e-web/journeys/05-backoffice/04-cliente-mcp.spec.mjs` | dev (Playwright) | E4 | passou |
| C02 Chamada fora do papel | mcp | mockado | `codigo/servicos/mcp-backoffice/tests/mcp.test.ts` | Local (Vitest) | E3 | passou |
| C03 Papel muda | mcp | unitário | `codigo/servicos/mcp-backoffice/tests/domain.test.ts` | Local (Vitest) | E3 | passou |
| C03 Papel muda | mcp | mockado | `codigo/servicos/mcp-backoffice/tests/mcp.test.ts` | Local (Vitest) | E3 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-24 | `fd43e3171` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#514; anexos em `06-qualidade/auditorias-de-desenvolvimento/05-backoffice/_local/` |
| E2 | 2026-12-24 | `5248f3f6c` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#599; anexos em `06-qualidade/auditorias-de-desenvolvimento/05-backoffice/_local/` |
| E3 | 2026-12-28 | `17a748f1443ee6cae3cbb6c8efb56aaa63a8a707` | Local (Vitest) | passou | PR da jornada do cliente MCP; os três casos com o texto da r52; anexos em `06-qualidade/auditorias-de-desenvolvimento/05-backoffice/_local/` |
| E4 | 2026-12-28 | `17a748f1443ee6cae3cbb6c8efb56aaa63a8a707` | dev (Playwright, deploy de `7ef8f29bb`) | passou | PR da jornada do cliente MCP: `04-cliente-mcp`, papel Suporte; cobre C01 |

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

A lista usa os papéis que a API de gestão devolve, e não os do token (DEC-1469): a troca de papel aparece na lista seguinte. A recusa imediata na chamada continua sendo da API.
