---
id: VAL-RF-IA-MCP-008
status: rascunho
deriva_de: [01-requisitos-funcionais/04-assistente-ia/capacidades/acesso-por-mcp/historias-de-usuario]
afeta: [mcp-membros]
rf: RF-IA-MCP-008
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-28
---

# Validação — RF-IA-MCP-008 Erros, limites e conteúdo para o cliente

Requisito: [RF-IA-MCP-008](../../../../01-requisitos-funcionais/04-assistente-ia/capacidades/acesso-por-mcp/historias-de-usuario/README.md#rf-ia-mcp-008--erros-limites-e-conteúdo-para-o-cliente) · capacidade `acesso-por-mcp` · matriz: [RF-IA-MCP-008](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-IA-MCP-008` | `11b89ff2a9c60db9` | — |
| Cenário | `Regra do app` | `08c577e3fb1f3c2c` | — |
| Cenário | `Limite de chamadas` | `8e3445b7deccf392` | — |
| Cenário | `Texto dos dados não é instrução` | `fa76f5ee6ac09e0b` | — |
| Cenário | `Resposta longa` | `69f7011c8122fdd9` | — |
| Cenário | `Não gasta o teto do assistente` | `a0912face3f4c102` | — |
| RN | `RN-IA-MCP-010` | `79760326be878d92` | — |
| RN | `RN-IA-MCP-011` | `df33fd1c0110debe` | — |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-IA-MCP-008` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Regra do app | mcp-mem | unitário | `codigo/servicos/mcp-membros/tests/tools.test.ts` | CI ci-mcp-membros | E2 | passou |
| C01 Regra do app | mcp-mem | mockado | `codigo/servicos/mcp-membros/tests/tools.test.ts` | CI ci-mcp-membros | E2 | passou |
| C01 Regra do app | mcp-mem | E2E | `codigo/e2e-channels/journeys/04-assistente-ia/02-consultar-e-alterar.spec.mjs` | dev (cliente MCP de teste) | E4 | passou |
| C02 Limite de chamadas | mcp-mem | unitário | `codigo/servicos/mcp-membros/tests/tools.test.ts` | CI ci-mcp-membros | E2 | passou |
| C02 Limite de chamadas | mcp-mem | mockado | `codigo/servicos/mcp-membros/tests/tools.test.ts` | CI ci-mcp-membros | E2 | passou |
| C02 Limite de chamadas | mcp-mem | E2E | `codigo/e2e-channels/journeys/04-assistente-ia/02-consultar-e-alterar.spec.mjs` | dev (cliente MCP de teste) | E4 | passou |
| C03 Texto dos dados não é instrução | mcp-mem | unitário | `codigo/servicos/mcp-membros/tests/tools.test.ts` | CI ci-mcp-membros | E2 | passou |
| C03 Texto dos dados não é instrução | mcp-mem | mockado | `codigo/servicos/mcp-membros/tests/tools.test.ts` | CI ci-mcp-membros | E2 | passou |
| C03 Texto dos dados não é instrução | mcp-mem | E2E | `codigo/e2e-channels/journeys/04-assistente-ia/02-consultar-e-alterar.spec.mjs` | dev (cliente MCP de teste) | E4 | passou |
| C04 Resposta longa | mcp-mem | unitário | `codigo/servicos/mcp-membros/tests/tools.test.ts` | CI ci-mcp-membros | E2 | passou |
| C04 Resposta longa | mcp-mem | mockado | `codigo/servicos/mcp-membros/tests/tools.test.ts` | CI ci-mcp-membros | E2 | passou |
| C04 Resposta longa | mcp-mem | E2E | `codigo/e2e-channels/journeys/04-assistente-ia/02-consultar-e-alterar.spec.mjs` | dev (cliente MCP de teste) | E4 | passou |
| C05 Não gasta o teto do assistente | mcp-mem | mockado | `codigo/servicos/mcp-membros/tests/tools.test.ts` | CI ci-mcp-membros | E2 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-28 | e6e67385c | Local Node 24 | 83 passou / 0 falhou / 0 pulou (servidor do MCP) | [PR 967](https://github.com/titsch-guilherme/my-family-pal/pull/967) |
| E2 | 2026-12-28 | 16fa238ba | Local Node 24 | 84 passou / 0 falhou / 0 pulou (servidor do MCP) | [PR 967](https://github.com/titsch-guilherme/my-family-pal/pull/967) |
| E3 | 2026-12-28 | f33399f6e | dev (cliente MCP de teste) | 1 passou / 0 falhou / 0 pulou (jornada `02-consultar-e-alterar`) | [PR 992](https://github.com/titsch-guilherme/my-family-pal/pull/992) |
| E4 | 2026-12-28 | 82b6515bc | dev (cliente MCP de teste) | 1 passou / 0 falhou / 0 pulou (jornada `02-consultar-e-alterar`) | [PR 992](https://github.com/titsch-guilherme/my-family-pal/pull/992) |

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

- Só o servidor. A conferência do acesso, a pausa, as exigências da equipe e o registro das ações são simulados nos testes: os adaptadores de verdade vêm nos próximos PRs, e o servidor não é publicado antes deles.
- O E2E em `dev` do `mcp-mem` ainda não existe: depende do cliente de teste do `RF-IA-MCP-009`.
