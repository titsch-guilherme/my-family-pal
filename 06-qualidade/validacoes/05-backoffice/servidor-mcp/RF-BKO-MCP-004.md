---
id: VAL-RF-BKO-MCP-004
status: rascunho
deriva_de: [01-requisitos-funcionais/05-backoffice/capacidades/servidor-mcp/historias-de-usuario]
afeta: [mcp-backoffice]
rf: RF-BKO-MCP-004
status_teste: automatizado   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-28
---

# Validação — RF-BKO-MCP-004 Confirmação em duas etapas para o que muda dados

Requisito: [RF-BKO-MCP-004](../../../../01-requisitos-funcionais/05-backoffice/capacidades/servidor-mcp/historias-de-usuario/README.md#rf-bko-mcp-004--confirmação-em-duas-etapas-para-o-que-muda-dados) · capacidade `servidor-mcp` · matriz: [RF-BKO-MCP-004](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-BKO-MCP-004` | `4c10bc361c188926` | E4 |
| Cenário | `Prévia e confirmação` | `946992c2c58d624d` | E4 |
| Cenário | `Confirmação vencida ou trocada` | `7cc6521eb1b168c6` | E4 |
| Cenário | `Irreversível pede a pessoa` | `c3d9ad608f4a7e04` | E4 |
| Cenário | `Leitura não pede confirmação` | `96339c338bb01aae` | E4 |
| Cenário | `Aprovação recusada, vencida ou de outra pessoa` | `cfb646e795819a69` | E4 |
| RN | `RN-BKO-MCP-004` | `2107245eacd044f3` | E4 |
| Contrato | `codigo/contratos/family/admin/commands/AdminBlockUser.v1.json` | `38f7f1ff500aaa9f` | E4 |
| Contrato | `codigo/contratos/family/admin/commands/AdminRemoveMember.v1.json` | `d9869123666d822e` | E4 |
| Tela | `backoffice/Entrar` | `14855a16e64bf2be` | E4 |
| Componente | `Badge` | `ee6d5a9ea892e214` | E4 |
| Componente | `Banner` | `ccded58ba9b878c6` | E4 |
| Componente | `Button` | `14619664fcc3d575` | E4 |
| Componente | `Card` | `45548f5420e11dbb` | E4 |
| Componente | `Field` | `d52ff7b13a7cc200` | E4 |
| Componente | `Sheet` | `3bc0c698c67722db` | E4 |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-BKO-MCP-004` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Prévia e confirmação | admin | — | N/A — no painel a prévia, a confirmação vencida e a leitura são provadas nos RFs de cada tela; aqui o caso é só do MCP | — | — | — |
| C01 Prévia e confirmação | mcp | mockado | `codigo/servicos/mcp-backoffice/tests/mcp.test.ts` | Local (Vitest) | E4 | passou |
| C02 Confirmação vencida ou trocada | admin | — | N/A — no painel a prévia, a confirmação vencida e a leitura são provadas nos RFs de cada tela; aqui o caso é só do MCP | — | — | — |
| C02 Confirmação vencida ou trocada | mcp | mockado | `codigo/servicos/mcp-backoffice/tests/mcp.test.ts` | Local (Vitest) | E4 | passou |
| C02 Confirmação vencida ou trocada | mcp | unitário | `codigo/servicos/mcp-backoffice/tests/domain.test.ts` | Local (Vitest) | E4 | passou |
| C03 Irreversível pede a pessoa | admin | mockado | `codigo/apps/web-admin-app/tests/approve-action.test.tsx` | Local (Vitest) | E4 | passou |
| C03 Irreversível pede a pessoa | bko | unitário | `codigo/servicos/servicos-cqrs/servico-backoffice/command-side/tests/action-requests.test.ts` | Local (Vitest) | E4 | passou |
| C03 Irreversível pede a pessoa | mcp | mockado | `codigo/servicos/mcp-backoffice/tests/mcp.test.ts` | Local (Vitest) | E4 | passou |
| C04 Leitura não pede confirmação | admin | — | N/A — no painel a prévia, a confirmação vencida e a leitura são provadas nos RFs de cada tela; aqui o caso é só do MCP | — | — | — |
| C04 Leitura não pede confirmação | mcp | mockado | `codigo/servicos/mcp-backoffice/tests/mcp.test.ts` | Local (Vitest) | E4 | passou |
| C05 Aprovação recusada, vencida ou de outra pessoa | admin | mockado | `codigo/apps/web-admin-app/tests/approve-action.test.tsx` | Local (Vitest) | E4 | passou |
| C05 Aprovação recusada, vencida ou de outra pessoa | bko | unitário | `codigo/servicos/servicos-cqrs/servico-backoffice/command-side/tests/action-requests.test.ts` | Local (Vitest) | E4 | passou |
| C05 Aprovação recusada, vencida ou de outra pessoa | mcp | — | N/A — a recusa acontece na página do painel; no MCP a ação só continua sem aprovação (C03) | — | — | — |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-24 | `fd43e3171` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#514; anexos em `06-qualidade/auditorias-de-desenvolvimento/05-backoffice/_local/` |
| E2 | 2026-12-24 | `2ed236696` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#550; anexos em `06-qualidade/auditorias-de-desenvolvimento/05-backoffice/_local/` |
| E3 | 2026-12-24 | `8d10d5fc1` | Local (Vitest e Chromium) | passou | PR titsch-guilherme/my-family-pal#629; anexos em `06-qualidade/auditorias-de-desenvolvimento/05-backoffice/_local/` |
| E4 | 2026-12-28 | `84a06b742c61cc12425d003aec51c46caa195752` | Local (Vitest) | passou | PR do fechamento do MCP do backoffice: todos os casos fora do E2E; anexos em `06-qualidade/auditorias-de-desenvolvimento/05-backoffice/_local/` |

## 3. RNF verificados junto

| RNF | Como foi verificado | Execução | Resultado |
|---|---|---|---|

## 4. Revalidações

Uma linha por rodada, escrita pelo `validacao.py revalidar` (`V1` = validação inicial).

| Rodada | Data | Artefatos alterados | Critérios reexecutados | Sem impacto (motivo) | Execução |
|---|---|---|---|---|---|
| V1 | 2026-12-28 | validação inicial | C01, C02, C03, C04, C05 | — | E4 |

## 5. Critérios retirados

Cenários removidos da história. A linha sai da tabela 1 e fica aqui com a última prova.

| Critério retirado | Retirado em | Rodada | Última execução | Resultado |
|---|---|---|---|---|

## 6. Desvios e observações

A cobrança da aprovação é do `@mfp/admin-kit` (`tests/commands.test.ts` e `aws.test.ts`), a mesma para todos os serviços. Desde a DEC-1210, só a passkey aprova: um login com senha e código, mesmo depois do pedido, é recusado (E3). Falta a prova em `dev` com um cliente real.
