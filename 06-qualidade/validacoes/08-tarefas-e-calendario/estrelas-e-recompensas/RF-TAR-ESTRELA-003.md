---
id: VAL-RF-TAR-ESTRELA-003
status: rascunho
deriva_de: [01-requisitos-funcionais/08-tarefas-e-calendario/capacidades/estrelas-e-recompensas/historias-de-usuario]
afeta: []
rf: RF-TAR-ESTRELA-003
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-24
---

# Validação — RF-TAR-ESTRELA-003 Ver as estrelas de um membro

Requisito: [RF-TAR-ESTRELA-003](../../../../01-requisitos-funcionais/08-tarefas-e-calendario/capacidades/estrelas-e-recompensas/historias-de-usuario/README.md#rf-tar-estrela-003--ver-as-estrelas-de-um-membro-decidido-em-2026-12-24-tar-p-21) · capacidade `estrelas-e-recompensas` · matriz: [RF-TAR-ESTRELA-003](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-TAR-ESTRELA-003` | `212ee6070d4d73f8` | — |
| Cenário | `Saldo e histórico` | `a05a7404b05ed2a7` | — |
| Cenário | `Dependente com conta` | `c9126d7be00bd8af` | — |
| Cenário | `Pedido direto ao serviço` | `83f424747eb69fa9` | — |
| Cenário | `Sem comparação` | `85413c04589f200e` | — |
| RN | `RN-TAR-ESTRELA-006` | `6c451668335815a7` | — |
| RN | `RN-TAR-ESTRELA-007` | `a72b03e670a9a555` | — |
| Contrato | `codigo/contratos/planner/queries/GetStars.v1.json` | `7094c700f4d7d848` | — |
| Tela | `tarefas-e-calendario/Estrelas` | `859a521bc4944eba` | — |
| Componente | `ActionDock` | `d67f7589857e9fd0` | — |
| Componente | `Avatar` | `6401c9f0d21fa338` | — |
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
| Componente | `TopBar` | `b587f4f3dccd38b7` | — |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-TAR-ESTRELA-003` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Saldo e histórico |  |  |  |  |  |  |
| C02 Dependente com conta |  |  |  |  |  |  |
| C03 Pedido direto ao serviço |  |  |  |  |  |  |
| C04 Sem comparação |  |  |  |  |  |  |
| C01 Saldo e histórico | tar | unitário | `codigo/servicos/servicos-cqrs/servico-tarefas-e-calendario/query-side/tests/rf-tar-estrela.test.ts` | Local (Vitest) | E1 | passou |
| C02 Dependente com conta | tar | unitário | `codigo/servicos/servicos-cqrs/servico-tarefas-e-calendario/query-side/tests/rf-tar-estrela.test.ts` | Local (Vitest) | E1 | passou |
| C03 Pedido direto ao serviço | tar | unitário | `codigo/servicos/servicos-cqrs/servico-tarefas-e-calendario/query-side/tests/rf-tar-estrela.test.ts` | Local (Vitest) | E1 | passou |
| C04 Sem comparação | tar | — | N/A — a ordem e a falta de comparação são da tela | — | — | — |
| C01 Saldo e histórico | web | mockado | `codigo/apps/web-app/modules/tasks/tests/rf-tar-estrela.test.tsx` | Local (Vitest) | E2 | passou |
| C02 Dependente com conta | web | mockado | `codigo/apps/web-app/modules/tasks/tests/rf-tar-estrela.test.tsx` | Local (Vitest) | E2 | passou |
| C03 Pedido direto ao serviço | web | — | N/A — o cenário é um pedido direto ao serviço, sem tela; provado no servico-tarefas-e-calendario | — | — | — |
| C04 Sem comparação | web | mockado | `codigo/apps/web-app/modules/tasks/tests/rf-tar-estrela.test.tsx` | Local (Vitest) | E2 | passou |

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
