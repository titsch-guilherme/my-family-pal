---
id: VAL-RF-TAR-HABITO-004
status: rascunho
deriva_de: [01-requisitos-funcionais/08-tarefas-e-calendario/capacidades/habitos-e-cronometro/historias-de-usuario]
afeta: []
rf: RF-TAR-HABITO-004
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2027-01-01
---

# Validação — RF-TAR-HABITO-004 Usar o cronômetro

Requisito: [RF-TAR-HABITO-004](../../../../01-requisitos-funcionais/08-tarefas-e-calendario/capacidades/habitos-e-cronometro/historias-de-usuario/README.md#rf-tar-habito-004--usar-o-cronômetro-decidido-em-2026-12-24-tar-p-24) · capacidade `habitos-e-cronometro` · matriz: [RF-TAR-HABITO-004](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-TAR-HABITO-004` | `c74acb78c009141c` | — |
| Cenário | `Contagem até o fim` | `28e9a757e47cfb46` | — |
| Cenário | `Pausar e retomar` | `9b6f70d52c9d3fd3` | — |
| Cenário | `App em segundo plano` | `cbbbdd7f0bff11d0` | — |
| Cenário | `Terminar antes` | `27f33d037fee095c` | — |
| Cenário | `Fim sem marcar` | `fa406d8f1a4bf0ee` | — |
| Cenário | `Movimento reduzido e leitor de tela` | `247241f1a3a6f660` | — |
| RN | `RN-TAR-HABITO-008` | `65bbefbcfe939839` | — |
| RN | `RN-TAR-HABITO-009` | `bcaa2d4266e1c7ed` | — |
| RN | `RN-TAR-HABITO-010` | `d60a80cf3b091a34` | — |
| Contrato | `codigo/contratos/planner/commands/CompleteTaskOccurrence.v1.json` | `f9902715ccd367d0` | — |
| Tela | `tarefas-e-calendario/Cronometro` | `699336c1ea838a39` | — |
| Componente | `ActionDock` | `d67f7589857e9fd0` | — |
| Componente | `Button` | `14619664fcc3d575` | — |
| Componente | `IconButton` | `9f61e15a74322502` | — |
| Componente | `NavigationRail` | `6018bfc482d1154d` | — |
| Componente | `SegmentedControl` | `7abe6fd2d73d2460` | — |
| Componente | `Snackbar` | `4043294fb5739ed8` | — |
| Componente | `TopBar` | `b587f4f3dccd38b7` | — |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-TAR-HABITO-004` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Contagem até o fim |  |  |  |  |  |  |
| C02 Pausar e retomar |  |  |  |  |  |  |
| C03 App em segundo plano |  |  |  |  |  |  |
| C04 Terminar antes |  |  |  |  |  |  |
| C05 Fim sem marcar |  |  |  |  |  |  |
| C06 Movimento reduzido e leitor de tela |  |  |  |  |  |  |
| C01 Contagem até o fim | web | mockado | `codigo/apps/web-app/modules/tasks/tests/rf-tar-habito.test.tsx` | Local (Vitest) | E1 | passou |
| C02 Pausar e retomar | web | mockado | `codigo/apps/web-app/modules/tasks/tests/rf-tar-habito.test.tsx` | Local (Vitest) | E1 | passou |
| C03 App em segundo plano | web | mockado | `codigo/apps/web-app/modules/tasks/tests/rf-tar-habito.test.tsx` | Local (Vitest) | E1 | passou |
| C04 Terminar antes | web | mockado | `codigo/apps/web-app/modules/tasks/tests/rf-tar-habito.test.tsx` | Local (Vitest) | E1 | passou |
| C05 Fim sem marcar | web | mockado | `codigo/apps/web-app/modules/tasks/tests/rf-tar-habito.test.tsx` | Local (Vitest) | E1 | passou |
| C06 Movimento reduzido e leitor de tela | web | mockado | `codigo/apps/web-app/modules/tasks/tests/rf-tar-habito.test.tsx` | Local (Vitest) | E1 | passou |
| C01 Contagem até o fim | web | unitário | `codigo/apps/web-app/modules/tasks/tests/timer.test.ts` | Local (Vitest) | E1 | passou |
| C02 Pausar e retomar | web | unitário | `codigo/apps/web-app/modules/tasks/tests/timer.test.ts` | Local (Vitest) | E1 | passou |
| C03 App em segundo plano | web | unitário | `codigo/apps/web-app/modules/tasks/tests/timer.test.ts` | Local (Vitest) | E1 | passou |
| C04 Terminar antes | web | unitário | `codigo/apps/web-app/modules/tasks/tests/timer.test.ts` | Local (Vitest) | E1 | passou |
| C05 Fim sem marcar | web | unitário | `codigo/apps/web-app/modules/tasks/tests/timer.test.ts` | Local (Vitest) | E1 | passou |
| C07 Sair da conta | web | mockado | `codigo/apps/web-app/modules/tasks/tests/rf-tar-habito.test.tsx` | Local (Vitest) | E2 | passou |
| C07 Sair da conta | web | unitário | `codigo/apps/web-app/modules/tasks/tests/browser-device-store.test.ts` | Local (Vitest) | E2 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-31 | `fc4ca8f40e` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#1120; anexos em `06-qualidade/auditorias-de-desenvolvimento/08-tarefas-e-calendario/_local/` |
| E2 | 2027-01-01 | `2483d2145f` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#1152; anexos em `06-qualidade/auditorias-de-desenvolvimento/08-tarefas-e-calendario/_local/` |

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
