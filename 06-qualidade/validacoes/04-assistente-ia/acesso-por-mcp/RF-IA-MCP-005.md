---
id: VAL-RF-IA-MCP-005
status: rascunho
deriva_de: [01-requisitos-funcionais/04-assistente-ia/capacidades/acesso-por-mcp/historias-de-usuario]
afeta: [mcp-membros]
rf: RF-IA-MCP-005
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-28
---

# Validação — RF-IA-MCP-005 Prévia e confirmação, e ações que ficam só no app

Requisito: [RF-IA-MCP-005](../../../../01-requisitos-funcionais/04-assistente-ia/capacidades/acesso-por-mcp/historias-de-usuario/README.md#rf-ia-mcp-005--prévia-e-confirmação-e-ações-que-ficam-só-no-app) · capacidade `acesso-por-mcp` · matriz: [RF-IA-MCP-005](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-IA-MCP-005` | `f1ab575ced83ed8f` | — |
| Cenário | `Prévia primeiro` | `a3da100481820ade` | — |
| Cenário | `Confirmar` | `fca305b35fb1aa0d` | — |
| Cenário | `Confirmação que não vale` | `4538b7e67f15944e` | — |
| Cenário | `Só no app` | `192a5310660272e3` | — |
| Cenário | `Sem confirmação` | `355a75ce81b39296` | — |
| Cenário | `Exigência a mais da equipe` | `9f3ffbadba62af07` | — |
| Cenário | `Muitas alterações seguidas` | `6fdf9dfe591afcc5` | — |
| RN | `RN-IA-MCP-006` | `15a73066a55fc9cf` | — |
| RN | `RN-IA-MCP-007` | `d2e59502fea28124` | — |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-IA-MCP-005` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Prévia primeiro | mcp-mem | unitário | `codigo/servicos/mcp-membros/tests/confirmation.test.ts` | CI ci-mcp-membros | E2 | passou |
| C01 Prévia primeiro | mcp-mem | mockado | `codigo/servicos/mcp-membros/tests/confirmation.test.ts` | CI ci-mcp-membros | E2 | passou |
| C01 Prévia primeiro | mcp-mem | E2E | `codigo/e2e-channels/journeys/04-assistente-ia/02-consultar-e-alterar.spec.mjs` | dev (cliente MCP de teste) | E4 | passou |
| C02 Confirmar | mcp-mem | unitário | `codigo/servicos/mcp-membros/tests/confirmation.test.ts` | CI ci-mcp-membros | E2 | passou |
| C02 Confirmar | mcp-mem | mockado | `codigo/servicos/mcp-membros/tests/confirmation.test.ts` | CI ci-mcp-membros | E2 | passou |
| C02 Confirmar | mcp-mem | E2E | `codigo/e2e-channels/journeys/04-assistente-ia/02-consultar-e-alterar.spec.mjs` | dev (cliente MCP de teste) | E4 | passou |
| C03 Confirmação que não vale | mcp-mem | unitário | `codigo/servicos/mcp-membros/tests/confirmation.test.ts` | CI ci-mcp-membros | E2 | passou |
| C03 Confirmação que não vale | mcp-mem | mockado | `codigo/servicos/mcp-membros/tests/confirmation.test.ts` | CI ci-mcp-membros | E2 | passou |
| C03 Confirmação que não vale | mcp-mem | E2E | `codigo/e2e-channels/journeys/04-assistente-ia/02-consultar-e-alterar.spec.mjs` | dev (cliente MCP de teste) | E4 | passou |
| C04 Só no app | mcp-mem | unitário | `codigo/servicos/mcp-membros/tests/confirmation.test.ts` | CI ci-mcp-membros | E2 | passou |
| C04 Só no app | mcp-mem | mockado | `codigo/servicos/mcp-membros/tests/confirmation.test.ts` | CI ci-mcp-membros | E2 | passou |
| C04 Só no app | mcp-mem | E2E | `codigo/e2e-channels/journeys/04-assistente-ia/02-consultar-e-alterar.spec.mjs` | dev (cliente MCP de teste) | E4 | passou |
| C05 Sem confirmação | mcp-mem | mockado | `codigo/servicos/mcp-membros/tests/tools.test.ts` | CI ci-mcp-membros | E2 | passou |
| C05 Sem confirmação | mcp-mem | E2E | `codigo/e2e-channels/journeys/04-assistente-ia/02-consultar-e-alterar.spec.mjs` | dev (cliente MCP de teste) | E4 | passou |
| C06 Exigência a mais da equipe | mcp-mem | unitário | `codigo/servicos/mcp-membros/tests/confirmation.test.ts` | CI ci-mcp-membros | E2 | passou |
| C06 Exigência a mais da equipe | mcp-mem | mockado | `codigo/servicos/mcp-membros/tests/confirmation.test.ts` | CI ci-mcp-membros | E2 | passou |
| C07 Muitas alterações seguidas | mcp-mem | unitário | `codigo/servicos/mcp-membros/tests/confirmation.test.ts` | CI ci-mcp-membros | E2 | passou |
| C07 Muitas alterações seguidas | mcp-mem | mockado | `codigo/servicos/mcp-membros/tests/confirmation.test.ts` | CI ci-mcp-membros | E2 | passou |
| C07 Muitas alterações seguidas | mcp-mem | E2E | `codigo/e2e-channels/journeys/04-assistente-ia/02-consultar-e-alterar.spec.mjs` | dev (cliente MCP de teste) | E4 | passou |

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
