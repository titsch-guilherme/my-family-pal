---
id: VAL-RF-IA-MCP-009
status: rascunho
deriva_de: [01-requisitos-funcionais/04-assistente-ia/capacidades/acesso-por-mcp/historias-de-usuario]
afeta: [mcp-membros, servico-identidade-familia, infra]
rf: RF-IA-MCP-009
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-28
---

# Validação — RF-IA-MCP-009 Entrada de teste do MCP, só em dev

Requisito: [RF-IA-MCP-009](../../../../01-requisitos-funcionais/04-assistente-ia/capacidades/acesso-por-mcp/historias-de-usuario/README.md#rf-ia-mcp-009--entrada-de-teste-do-mcp-só-em-dev) · capacidade `acesso-por-mcp` · matriz: [RF-IA-MCP-009](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-IA-MCP-009` | `9877b237c8b5b4db` | — |
| Cenário | `Liberar uma conta de teste` | `1c34b83606cce826` | — |
| Cenário | `Só conta de teste` | `8789396a5bf0bcf1` | — |
| Cenário | `Pessoa de verdade não entra pelo cliente de teste` | `a8ae2dcf7ae38d32` | — |
| Cenário | `Prod não tem a entrada de teste` | `9cb10dbd0db2ea24` | — |
| RN | `RN-IA-MCP-012` | `8cb265142cfe9a10` | — |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-IA-MCP-009` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Liberar uma conta de teste | id-fam | unitário | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-idf-teste-unit.test.ts` | CI ci-servicos | E1 | passou |
| C01 Liberar uma conta de teste | id-fam | mockado | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-idf-teste-001.test.ts` | CI ci-servicos | E1 | passou |
| C01 Liberar uma conta de teste | mcp-mem | E2E | `codigo/e2e-channels/journeys/04-assistente-ia/01-conectar-e-perder-o-acesso.spec.mjs` | dev (cliente MCP de teste) | E3 | passou |
| C02 Só conta de teste | id-fam | unitário | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-idf-teste-unit.test.ts` | CI ci-servicos | E1 | passou |
| C02 Só conta de teste | id-fam | mockado | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-idf-teste-001.test.ts` | CI ci-servicos | E1 | passou |
| C02 Só conta de teste | mcp-mem | E2E | `codigo/e2e-channels/journeys/04-assistente-ia/01-conectar-e-perder-o-acesso.spec.mjs` | dev (cliente MCP de teste) | E3 | passou |
| C03 Pessoa de verdade não entra pelo cliente de teste | id-fam | unitário | `codigo/servicos/servicos-cqrs/servico-identidade-familia/query-side/tests/rf-ia-mcp-002.test.ts` | CI ci-servicos | E1 | passou |
| C03 Pessoa de verdade não entra pelo cliente de teste | mcp-mem | unitário | `codigo/servicos/mcp-membros/tests/sign-in.test.ts` | CI ci-mcp-membros | E1 | passou |
| C03 Pessoa de verdade não entra pelo cliente de teste | mcp-mem | mockado | `codigo/servicos/mcp-membros/tests/sign-in.test.ts` | CI ci-mcp-membros | E1 | passou |
| C04 Prod não tem a entrada de teste | infra | unitário | `codigo/infra/test/member-mcp-login.test.ts` | CI ci-infra | E1 | passou |
| C04 Prod não tem a entrada de teste | id-fam | mockado | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-idf-teste-001.test.ts` | CI ci-servicos | E1 | passou |
| C04 Prod não tem a entrada de teste | mcp-mem | N/A | N/A — sem caso neste componente (tabela de casos de teste do RF) | — | — | N/A |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-28 | 9863d5507 | Local Node 24 | 297 passou / 0 falhou / 0 pulou (escrita da identidade); 192 passou / 0 falhou / 0 pulou (leitura da identidade); 108 passou / 0 falhou / 0 pulou (servidor do MCP); 254 passou / 0 falhou / 19 pulou (infra) | [PR 980](https://github.com/titsch-guilherme/my-family-pal/pull/980) |
| E2 | 2026-12-28 | f33399f6e | dev (cliente MCP de teste) | 1 passou / 0 falhou / 0 pulou (jornada `01-conectar-e-perder-o-acesso`) | [PR 992](https://github.com/titsch-guilherme/my-family-pal/pull/992) |
| E3 | 2026-12-28 | 82b6515bc | dev (cliente MCP de teste) | 1 passou / 0 falhou / 0 pulou (jornada `01-conectar-e-perder-o-acesso`) | [PR 992](https://github.com/titsch-guilherme/my-family-pal/pull/992) |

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

Nenhum.
