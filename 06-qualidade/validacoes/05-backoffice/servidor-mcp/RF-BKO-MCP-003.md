---
id: VAL-RF-BKO-MCP-003
status: rascunho
deriva_de: [01-requisitos-funcionais/05-backoffice/capacidades/servidor-mcp/historias-de-usuario]
afeta: [mcp-backoffice]
rf: RF-BKO-MCP-003
status_teste: verificado em dev   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-28
---

# Validação — RF-BKO-MCP-003 Ferramentas conforme o papel

Requisito: [RF-BKO-MCP-003](../../../../01-requisitos-funcionais/05-backoffice/capacidades/servidor-mcp/historias-de-usuario/README.md#rf-bko-mcp-003--ferramentas-conforme-o-papel) · capacidade `servidor-mcp` · matriz: [RF-BKO-MCP-003](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-BKO-MCP-003` | `e8337c1efe5f580b` | E5 |
| Cenário | `Lista por papel` | `cf40b653ee37580b` | E5 |
| Cenário | `Chamada fora do papel` | `f4302d1b50de0252` | E5 |
| Cenário | `Papel muda` | `c4ff0afffd56a137` | E5 |
| RN | `RN-BKO-MCP-003` | `5f22d69dc99199e2` | E5 |
| Contrato | `codigo/contratos/backoffice/admin/queries/AdminGetMyOperator.v1.json` | `f4570cad435f61e3` | E5 |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-BKO-MCP-003` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Lista por papel | mcp | mockado | `codigo/servicos/mcp-backoffice/tests/mcp.test.ts` | Local (Vitest) | E5 | passou |
| C01 Lista por papel | mcp | E2E | `codigo/e2e-web/journeys/05-backoffice/04-cliente-mcp.spec.mjs` | dev (Playwright) | E4 | passou |
| C02 Chamada fora do papel | mcp | mockado | `codigo/servicos/mcp-backoffice/tests/mcp.test.ts` | Local (Vitest) | E5 | passou |
| C03 Papel muda | mcp | unitário | `codigo/servicos/mcp-backoffice/tests/domain.test.ts` | Local (Vitest) | E5 | passou |
| C03 Papel muda | mcp | mockado | `codigo/servicos/mcp-backoffice/tests/mcp.test.ts` | Local (Vitest) | E5 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-24 | `fd43e3171` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#514; anexos em `06-qualidade/auditorias-de-desenvolvimento/05-backoffice/_local/` |
| E2 | 2026-12-24 | `5248f3f6c` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#599; anexos em `06-qualidade/auditorias-de-desenvolvimento/05-backoffice/_local/` |
| E3 | 2026-12-28 | `17a748f1443ee6cae3cbb6c8efb56aaa63a8a707` | Local (Vitest) | passou | PR da jornada do cliente MCP; os três casos com o texto da r52; anexos em `06-qualidade/auditorias-de-desenvolvimento/05-backoffice/_local/` |
| E4 | 2026-12-28 | `17a748f1443ee6cae3cbb6c8efb56aaa63a8a707` | dev (Playwright, deploy de `7ef8f29bb`) | passou | PR da jornada do cliente MCP: `04-cliente-mcp`, papel Suporte; cobre C01 |
| E5 | 2026-12-28 | `84a06b742c61cc12425d003aec51c46caa195752` | Local (Vitest) | passou | PR do fechamento do MCP do backoffice: todos os casos fora do E2E; anexos em `06-qualidade/auditorias-de-desenvolvimento/05-backoffice/_local/` |

## 3. RNF verificados junto

| RNF | Como foi verificado | Execução | Resultado |
|---|---|---|---|

## 4. Revalidações

Uma linha por rodada, escrita pelo `validacao.py revalidar` (`V1` = validação inicial).

| Rodada | Data | Artefatos alterados | Critérios reexecutados | Sem impacto (motivo) | Execução |
|---|---|---|---|---|---|
| V1 | 2026-12-28 | validação inicial | C01, C02, C03 | — | E5 |

## 5. Critérios retirados

Cenários removidos da história. A linha sai da tabela 1 e fica aqui com a última prova.

| Critério retirado | Retirado em | Rodada | Última execução | Resultado |
|---|---|---|---|---|

## 6. Desvios e observações

A lista usa os papéis que a API de gestão devolve, e não os do token (DEC-1469): a troca de papel aparece na lista seguinte. A recusa imediata na chamada continua sendo da API.
