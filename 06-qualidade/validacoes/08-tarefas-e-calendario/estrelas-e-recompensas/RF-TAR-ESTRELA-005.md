---
id: VAL-RF-TAR-ESTRELA-005
status: rascunho
deriva_de: [01-requisitos-funcionais/08-tarefas-e-calendario/capacidades/estrelas-e-recompensas/historias-de-usuario]
afeta: []
rf: RF-TAR-ESTRELA-005
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-24
---

# Validação — RF-TAR-ESTRELA-005 Resgatar uma recompensa

Requisito: [RF-TAR-ESTRELA-005](../../../../01-requisitos-funcionais/08-tarefas-e-calendario/capacidades/estrelas-e-recompensas/historias-de-usuario/README.md#rf-tar-estrela-005--resgatar-uma-recompensa-decidido-em-2026-12-24-tar-p-22) · capacidade `estrelas-e-recompensas` · matriz: [RF-TAR-ESTRELA-005](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-TAR-ESTRELA-005` | `bf2307427872a21c` | — |
| Cenário | `Adulto resgata` | `22bcbdc0066aaf11` | — |
| Cenário | `Dependente pede` | `512a577b828874a2` | — |
| Cenário | `Adulto aceita ou recusa` | `c5b17eaff15627d6` | — |
| Cenário | `Saldo insuficiente` | `45a4bda4e584b6fc` | — |
| Cenário | `Dois resgates ao mesmo tempo` | `68b2a57ce4cb1226` | — |
| RN | `RN-TAR-ESTRELA-010` | `9537987e2ed6e543` | — |
| RN | `RN-TAR-ESTRELA-011` | `88c5cef7de83075f` | — |
| RN | `RN-TAR-ESTRELA-012` | `ee9f59b2484b48c1` | — |
| Contrato | `codigo/contratos/planner/commands/DecideRewardRequest.v1.json` | `7b762872bcfe4ba8` | — |
| Contrato | `codigo/contratos/planner/queries/ListRewards.v1.json` | `046d9f474f04f8d3` | — |
| Contrato | `codigo/contratos/planner/commands/RedeemReward.v1.json` | `69efeff1efa2dd84` | — |
| Contrato | `codigo/contratos/planner/events/RewardRedeemed.v1.json` | `c86d1df8d7abd5d0` | — |
| Contrato | `codigo/contratos/planner/events/RewardRequestDeclined.v1.json` | `0644567c2201bf88` | — |
| Contrato | `codigo/contratos/planner/events/RewardRequested.v1.json` | `a452bb180ce8d5f9` | — |
| Contrato | `codigo/contratos/planner/events/StarsChanged.v1.json` | `fc2accd63338b6b7` | — |
| Tela | `tarefas-e-calendario/Recompensas` | `f1749b9275420286` | — |
| Componente | `ActionDock` | `d67f7589857e9fd0` | — |
| Componente | `Avatar` | `6401c9f0d21fa338` | — |
| Componente | `Banner` | `ccded58ba9b878c6` | — |
| Componente | `Button` | `14619664fcc3d575` | — |
| Componente | `Chip` | `7b4bc821aeb40fc0` | — |
| Componente | `EmptyState` | `e81b481a75b072a7` | — |
| Componente | `Field` | `d52ff7b13a7cc200` | — |
| Componente | `IconButton` | `9f61e15a74322502` | — |
| Componente | `ListItem` | `e28783b7588ad6d2` | — |
| Componente | `NavigationRail` | `6018bfc482d1154d` | — |
| Componente | `SegmentedControl` | `7abe6fd2d73d2460` | — |
| Componente | `Sheet` | `3bc0c698c67722db` | — |
| Componente | `Snackbar` | `4043294fb5739ed8` | — |
| Componente | `TaskItem` | `2ee5e2552a7665d2` | — |
| Componente | `TopBar` | `b587f4f3dccd38b7` | — |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-TAR-ESTRELA-005` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Adulto resgata |  |  |  |  |  |  |
| C02 Dependente pede |  |  |  |  |  |  |
| C03 Adulto aceita ou recusa |  |  |  |  |  |  |
| C04 Saldo insuficiente |  |  |  |  |  |  |
| C05 Dois resgates ao mesmo tempo |  |  |  |  |  |  |
| C01 Adulto resgata | tar | unitário | `codigo/servicos/servicos-cqrs/servico-tarefas-e-calendario/command-side/tests/rf-tar-estrela.test.ts` | Local (Vitest) | E1 | passou |
| C02 Dependente pede | tar | unitário | `codigo/servicos/servicos-cqrs/servico-tarefas-e-calendario/command-side/tests/rf-tar-estrela.test.ts` | Local (Vitest) | E1 | passou |
| C03 Adulto aceita ou recusa | tar | unitário | `codigo/servicos/servicos-cqrs/servico-tarefas-e-calendario/command-side/tests/rf-tar-estrela.test.ts` | Local (Vitest) | E1 | passou |
| C04 Saldo insuficiente | tar | unitário | `codigo/servicos/servicos-cqrs/servico-tarefas-e-calendario/command-side/tests/rf-tar-estrela.test.ts` | Local (Vitest) | E1 | passou |
| C05 Dois resgates ao mesmo tempo | tar | unitário | `codigo/servicos/servicos-cqrs/servico-tarefas-e-calendario/command-side/tests/rf-tar-estrela.test.ts` | Local (Vitest) | E1 | passou |
| C01 Adulto resgata | web | mockado | `codigo/apps/web-app/modules/tasks/tests/rf-tar-estrela.test.tsx` | Local (Vitest) | E2 | passou |
| C02 Dependente pede | web | mockado | `codigo/apps/web-app/modules/tasks/tests/rf-tar-estrela.test.tsx` | Local (Vitest) | E2 | passou |
| C03 Adulto aceita ou recusa | web | mockado | `codigo/apps/web-app/modules/tasks/tests/rf-tar-estrela.test.tsx` | Local (Vitest) | E2 | passou |
| C04 Saldo insuficiente | web | mockado | `codigo/apps/web-app/modules/tasks/tests/rf-tar-estrela.test.tsx` | Local (Vitest) | E2 | passou |
| C05 Dois resgates ao mesmo tempo | web | mockado | `codigo/apps/web-app/modules/tasks/tests/rf-tar-estrela.test.tsx` | Local (Vitest) | E2 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-24 | `b80752aea` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#653; anexos em `06-qualidade/auditorias-de-desenvolvimento/08-tarefas-e-calendario/_local/` |
| E2 | 2026-12-25 | `96c6187661` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#PRNUM; anexos em `06-qualidade/auditorias-de-desenvolvimento/08-tarefas-e-calendario/_local/` |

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
