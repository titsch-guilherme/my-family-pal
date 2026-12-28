---
id: VAL-RF-IA-MCP-004
status: rascunho
deriva_de: [01-requisitos-funcionais/04-assistente-ia/capacidades/acesso-por-mcp/historias-de-usuario]
afeta: [mcp-membros, servico-identidade-familia]
rf: RF-IA-MCP-004
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-28
---

# Validação — RF-IA-MCP-004 As mesmas ferramentas do assistente, com as permissões da pessoa

Requisito: [RF-IA-MCP-004](../../../../01-requisitos-funcionais/04-assistente-ia/capacidades/acesso-por-mcp/historias-de-usuario/README.md#rf-ia-mcp-004--as-mesmas-ferramentas-do-assistente-com-as-permissões-da-pessoa) · capacidade `acesso-por-mcp` · matriz: [RF-IA-MCP-004](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-IA-MCP-004` | `8e0af59f7b2b44ea` | — |
| Cenário | `Consultar` | `a4f1491bb1977de4` | — |
| Cenário | `Alterar` | `51a9e0c13fdf2029` | — |
| Cenário | `Lista conforme o papel` | `2e9528e31fc3a3c8` | — |
| Cenário | `O serviço dá a palavra final` | `94fff48001e530c1` | — |
| Cenário | `Outra família` | `6e87943501fd4726` | — |
| Cenário | `Ferramentas de proposta ficam de fora` | `c1d0c97fea76f838` | — |
| Cenário | `Ação que depende do aparelho` | `e962f08aad5c9573` | — |
| RN | `RN-IA-MCP-005` | `158ef79de00b8bc3` | — |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-IA-MCP-004` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Consultar | mcp-mem | mockado | `codigo/servicos/mcp-membros/tests/tools.test.ts` | CI ci-mcp-membros | E2 | passou |
| C01 Consultar | mcp-mem | E2E | `codigo/e2e-channels/journeys/04-assistente-ia/02-consultar-e-alterar.spec.mjs` | dev (cliente MCP de teste) | E5 | passou |
| C01 Consultar | id-fam | N/A | N/A — sem caso neste componente (tabela de casos de teste do RF) | — | — | N/A |
| C02 Alterar | mcp-mem | mockado | `codigo/servicos/mcp-membros/tests/tools.test.ts` | CI ci-mcp-membros | E2 | passou |
| C02 Alterar | mcp-mem | E2E | `codigo/e2e-channels/journeys/04-assistente-ia/02-consultar-e-alterar.spec.mjs` | dev (cliente MCP de teste) | E5 | passou |
| C02 Alterar | id-fam | N/A | N/A — sem caso neste componente (tabela de casos de teste do RF) | — | — | N/A |
| C03 Lista conforme o papel | mcp-mem | unitário | `codigo/servicos/mcp-membros/tests/access.test.ts` | CI ci-mcp-membros | E2 | passou |
| C03 Lista conforme o papel | mcp-mem | mockado | `codigo/servicos/mcp-membros/tests/access.test.ts` | CI ci-mcp-membros | E2 | passou |
| C03 Lista conforme o papel | mcp-mem | E2E | `codigo/e2e-channels/journeys/04-assistente-ia/02-consultar-e-alterar.spec.mjs` | dev (cliente MCP de teste) | E5 | passou |
| C03 Lista conforme o papel | id-fam | N/A | N/A — sem caso neste componente (tabela de casos de teste do RF) | — | — | N/A |
| C04 O serviço dá a palavra final | mcp-mem | mockado | `codigo/servicos/mcp-membros/tests/tools.test.ts` | CI ci-mcp-membros | E2 | passou |
| C04 O serviço dá a palavra final | mcp-mem | E2E | `codigo/e2e-channels/journeys/04-assistente-ia/02-consultar-e-alterar.spec.mjs` | dev (cliente MCP de teste) | E5 | passou |
| C04 O serviço dá a palavra final | id-fam | unitário | `codigo/servicos/servicos-cqrs/servico-identidade-familia/query-side/tests/rf-ia-mcp-access.test.ts` | CI ci-servicos | E3 | passou |
| C05 Outra família | mcp-mem | mockado | `codigo/servicos/mcp-membros/tests/tools.test.ts` | CI ci-mcp-membros | E2 | passou |
| C05 Outra família | mcp-mem | E2E | `codigo/e2e-channels/journeys/04-assistente-ia/02-consultar-e-alterar.spec.mjs` | dev (cliente MCP de teste) | E5 | passou |
| C05 Outra família | id-fam | unitário | `codigo/servicos/servicos-cqrs/servico-identidade-familia/query-side/tests/rf-ia-mcp-access.test.ts` | CI ci-servicos | E3 | passou |
| C06 Ferramentas de proposta ficam de fora | mcp-mem | unitário | `codigo/servicos/mcp-membros/tests/access.test.ts` | CI ci-mcp-membros | E2 | passou |
| C06 Ferramentas de proposta ficam de fora | mcp-mem | E2E | `codigo/e2e-channels/journeys/04-assistente-ia/02-consultar-e-alterar.spec.mjs` | dev (cliente MCP de teste) | E5 | passou |
| C06 Ferramentas de proposta ficam de fora | id-fam | N/A | N/A — sem caso neste componente (tabela de casos de teste do RF) | — | — | N/A |
| C07 Ação que depende do aparelho | mcp-mem | unitário | `codigo/servicos/mcp-membros/tests/tools.test.ts` | CI ci-mcp-membros | E2 | passou |
| C07 Ação que depende do aparelho | mcp-mem | mockado | `codigo/servicos/mcp-membros/tests/tools.test.ts` | CI ci-mcp-membros | E2 | passou |
| C07 Ação que depende do aparelho | mcp-mem | E2E | `codigo/e2e-channels/journeys/04-assistente-ia/02-consultar-e-alterar.spec.mjs` | dev (cliente MCP de teste) | E5 | passou |
| C07 Ação que depende do aparelho | id-fam | N/A | N/A — sem caso neste componente (tabela de casos de teste do RF) | — | — | N/A |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-28 | e6e67385c | Local Node 24 | 83 passou / 0 falhou / 0 pulou (servidor do MCP) | [PR 967](https://github.com/titsch-guilherme/my-family-pal/pull/967) |
| E2 | 2026-12-28 | 16fa238ba | Local Node 24 | 84 passou / 0 falhou / 0 pulou (servidor do MCP) | [PR 967](https://github.com/titsch-guilherme/my-family-pal/pull/967) |
| E3 | 2026-12-28 | 4b1ba9ce7 | Local Node 24 | 476 passou / 0 falhou / 0 pulou (serviço de identidade e família) | [PR 972](https://github.com/titsch-guilherme/my-family-pal/pull/972) |
| E4 | 2026-12-28 | f33399f6e | dev (cliente MCP de teste) | 1 passou / 0 falhou / 0 pulou (jornada `02-consultar-e-alterar`) | [PR 992](https://github.com/titsch-guilherme/my-family-pal/pull/992) |
| E5 | 2026-12-28 | 82b6515bc | dev (cliente MCP de teste) | 1 passou / 0 falhou / 0 pulou (jornada `02-consultar-e-alterar`) | [PR 992](https://github.com/titsch-guilherme/my-family-pal/pull/992) |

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

- O servidor e o serviço de identidade e família. A pausa, as exigências da equipe e o registro das ações ainda são simulados nos testes do servidor, que não é publicado antes de ter os adaptadores de verdade.
- O E2E em `dev` do `mcp-mem` ainda não existe: depende do cliente de teste do `RF-IA-MCP-009`.
