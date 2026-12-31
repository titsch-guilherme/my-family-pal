---
id: VAL-RF-TAR-HABITO-002
status: rascunho
deriva_de: [01-requisitos-funcionais/08-tarefas-e-calendario/capacidades/habitos-e-cronometro/historias-de-usuario]
afeta: []
rf: RF-TAR-HABITO-002
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-24
---

# Validação — RF-TAR-HABITO-002 Sequência e recorde

Requisito: [RF-TAR-HABITO-002](../../../../01-requisitos-funcionais/08-tarefas-e-calendario/capacidades/habitos-e-cronometro/historias-de-usuario/README.md#rf-tar-habito-002--sequência-e-recorde-decidido-em-2026-12-24-tar-p-23) · capacidade `habitos-e-cronometro` · matriz: [RF-TAR-HABITO-002](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-TAR-HABITO-002` | `b5f7b8ae9faf42e0` | — |
| Cenário | `Sequência em andamento` | `75262b1a2bb982aa` | — |
| Cenário | `Hoje ainda por fazer` | `7cd32043c8398d88` | — |
| Cenário | `Dia em branco` | `3d6b0675353e648e` | — |
| Cenário | `Sem cobrança` | `7f286aeb91f9b00c` | — |
| Cenário | `Dia pulado` | `fcb9c35a4b2a296c` | — |
| RN | `RN-TAR-HABITO-003` | `42ca7985678ba97d` | — |
| RN | `RN-TAR-HABITO-004` | `5a06c473ad939a71` | — |
| RN | `RN-TAR-HABITO-005` | `f5a5ffeb69ec5a68` | — |
| Contrato | `codigo/contratos/planner/queries/GetHabitProgress.v1.json` | `fb96a7f7e617d804` | — |
| Tela | `tarefas-e-calendario/Habito` | `0ceecc76e7cd5e3c` | — |
| Componente | `ActionDock` | `d67f7589857e9fd0` | — |
| Componente | `Banner` | `ccded58ba9b878c6` | — |
| Componente | `Button` | `14619664fcc3d575` | — |
| Componente | `IconButton` | `9f61e15a74322502` | — |
| Componente | `MonthGrid` | `80db64f978f300b8` | — |
| Componente | `NavigationRail` | `6018bfc482d1154d` | — |
| Componente | `SegmentedControl` | `7abe6fd2d73d2460` | — |
| Componente | `Snackbar` | `4043294fb5739ed8` | — |
| Componente | `StatGroup` | `cc5cce7564c42049` | — |
| Componente | `TopBar` | `b587f4f3dccd38b7` | — |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-TAR-HABITO-002` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Sequência em andamento |  |  |  |  |  |  |
| C02 Hoje ainda por fazer |  |  |  |  |  |  |
| C03 Dia em branco |  |  |  |  |  |  |
| C04 Sem cobrança |  |  |  |  |  |  |
| C05 Dia pulado |  |  |  |  |  |  |
| C01 Sequência em andamento | tar | unitário | `codigo/servicos/servicos-cqrs/servico-tarefas-e-calendario/query-side/tests/rf-tar-habito.test.ts` | Local (Vitest) | E1 | passou |
| C02 Hoje ainda por fazer | tar | unitário | `codigo/servicos/servicos-cqrs/servico-tarefas-e-calendario/query-side/tests/rf-tar-habito.test.ts` | Local (Vitest) | E1 | passou |
| C03 Dia em branco | tar | unitário | `codigo/servicos/servicos-cqrs/servico-tarefas-e-calendario/query-side/tests/rf-tar-habito.test.ts` | Local (Vitest) | E1 | passou |
| C04 Sem cobrança | tar | unitário | `codigo/servicos/servicos-cqrs/servico-tarefas-e-calendario/query-side/tests/rf-tar-habito.test.ts` | Local (Vitest) | E1 | passou |
| C05 Dia pulado | tar | unitário | `codigo/servicos/servicos-cqrs/servico-tarefas-e-calendario/query-side/tests/rf-tar-habito.test.ts` | Local (Vitest) | E1 | passou |
| C01 Sequência em andamento | web | mockado | `codigo/apps/web-app/modules/tasks/tests/rf-tar-habito.test.tsx` | Local (Vitest) | E2 | passou |
| C02 Hoje ainda por fazer | web | mockado | `codigo/apps/web-app/modules/tasks/tests/rf-tar-habito.test.tsx` | Local (Vitest) | E2 | passou |
| C04 Sem cobrança | web | mockado | `codigo/apps/web-app/modules/tasks/tests/rf-tar-habito.test.tsx` | Local (Vitest) | E2 | passou |
| C03 Dia em branco | web | — | N/A — a sequência é calculada no serviço; provado no servico-tarefas-e-calendario | — | — | — |
| C05 Dia pulado | web | — | N/A — a sequência é calculada no serviço; provado no servico-tarefas-e-calendario | — | — | — |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-25 | `186cd4de5f` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#664; anexos em `06-qualidade/auditorias-de-desenvolvimento/08-tarefas-e-calendario/_local/` |
| E2 | 2026-12-31 | `56bb820486` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#PRNUM; anexos em `06-qualidade/auditorias-de-desenvolvimento/08-tarefas-e-calendario/_local/` |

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
