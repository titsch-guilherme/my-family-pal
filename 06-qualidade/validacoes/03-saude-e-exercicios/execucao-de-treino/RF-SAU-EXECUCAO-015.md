---
id: VAL-RF-SAU-EXECUCAO-015
status: rascunho
deriva_de: [01-requisitos-funcionais/03-saude-e-exercicios/capacidades/execucao-de-treino/historias-de-usuario]
afeta: []
rf: RF-SAU-EXECUCAO-015
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-23
---

# Validação — RF-SAU-EXECUCAO-015 Treino em andamento à vista nas telas principais

Requisito: [RF-SAU-EXECUCAO-015](../../../../01-requisitos-funcionais/03-saude-e-exercicios/capacidades/execucao-de-treino/historias-de-usuario/README.md#rf-sau-execucao-015--treino-em-andamento-à-vista-nas-telas-principais) · capacidade `execucao-de-treino` · matriz: [RF-SAU-EXECUCAO-015](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-SAU-EXECUCAO-015` | `01168bdd51de4939` | — |
| Cenário | `Cartão Continuar` | `bb6a609675da4665` | — |
| Cenário | `Onde não aparece` | `6af304f292a48be9` | — |
| Cenário | `Descanso correndo` | `b3a67878a18ddaf3` | — |
| Cenário | `Pausado` | `7ab237cb96bef09c` | — |
| Cenário | `Tela larga` | `ad0485f10249bb2e` | — |
| Cenário | `Sessão de outro membro` | `46eb3984ba3436d1` | — |
| Cenário | `Leitor de tela` | `e1afa37463292873` | — |
| Contrato | `codigo/contratos/health/queries/GetActiveWorkoutSession.v1.json` | `6f96ab9e4556e274` | — |
| Tela | `saude-e-exercicios/Objetivos` | `d41b5bf0cb2d1786` | — |
| Componente | `ActionDock` | `d67f7589857e9fd0` | — |
| Componente | `Avatar` | `6401c9f0d21fa338` | — |
| Componente | `Badge` | `ee6d5a9ea892e214` | — |
| Componente | `Banner` | `ccded58ba9b878c6` | — |
| Componente | `Button` | `14619664fcc3d575` | — |
| Componente | `Checkbox` | `ea5728feccf3b51b` | — |
| Componente | `Chip` | `7b4bc821aeb40fc0` | — |
| Componente | `EmptyState` | `e81b481a75b072a7` | — |
| Componente | `Field` | `d52ff7b13a7cc200` | — |
| Componente | `IconButton` | `9f61e15a74322502` | — |
| Componente | `ListItem` | `e28783b7588ad6d2` | — |
| Componente | `NavigationRail` | `6018bfc482d1154d` | — |
| Componente | `ProgressBar` | `0eee6fe36a1ffd6d` | — |
| Componente | `SegmentedControl` | `7abe6fd2d73d2460` | — |
| Componente | `SessionBar` | `ec1771b240ca363b` | — |
| Componente | `Sheet` | `3bc0c698c67722db` | — |
| Componente | `Snackbar` | `40edabe787a2d1cc` | — |
| Componente | `TabBar` | `09a5d97222cbf08e` | — |
| Componente | `TopBar` | `b587f4f3dccd38b7` | — |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-SAU-EXECUCAO-015` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Cartão Continuar | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-execucao-015.test.tsx` | Local (Vitest) | E1 | passou |
| C01 Cartão Continuar | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/shell/tests/navegacao-principal.test.tsx` | Local (Vitest) | E1 | passou |
| C01 Cartão Continuar | web | screenshot (Chromium) | `06-qualidade/auditorias-de-desenvolvimento/03-saude-e-exercicios/roteiro-de-captura.json` | Local (Chromium) | E1 | passou |
| C01 Cartão Continuar | and | N/A | N/A — ainda sem código: o teste entra no PR da plataforma que implementar | — | — | — |
| C01 Cartão Continuar | ios | N/A | N/A — ainda sem código: o teste entra no PR da plataforma que implementar | — | — | — |
| C02 Onde não aparece | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-execucao-015.test.tsx` | Local (Vitest) | E1 | passou |
| C02 Onde não aparece | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/shell/tests/navegacao-principal.test.tsx` | Local (Vitest) | E1 | passou |
| C02 Onde não aparece | and | N/A | N/A — ainda sem código: o teste entra no PR da plataforma que implementar | — | — | — |
| C02 Onde não aparece | ios | N/A | N/A — ainda sem código: o teste entra no PR da plataforma que implementar | — | — | — |
| C03 Descanso correndo | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-execucao-015.test.tsx` | Local (Vitest) | E1 | passou |
| C03 Descanso correndo | web | screenshot (Chromium) | `06-qualidade/auditorias-de-desenvolvimento/03-saude-e-exercicios/roteiro-de-captura.json` | Local (Chromium) | E1 | passou |
| C03 Descanso correndo | and | N/A | N/A — ainda sem código: o teste entra no PR da plataforma que implementar | — | — | — |
| C03 Descanso correndo | ios | N/A | N/A — ainda sem código: o teste entra no PR da plataforma que implementar | — | — | — |
| C04 Pausado | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-execucao-015.test.tsx` | Local (Vitest) | E1 | passou |
| C04 Pausado | and | N/A | N/A — ainda sem código: o teste entra no PR da plataforma que implementar | — | — | — |
| C04 Pausado | ios | N/A | N/A — ainda sem código: o teste entra no PR da plataforma que implementar | — | — | — |
| C05 Tela larga | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/shell/tests/navegacao-principal.test.tsx` | Local (Vitest) | E1 | passou |
| C05 Tela larga | web | screenshot (Chromium) | `06-qualidade/auditorias-de-desenvolvimento/03-saude-e-exercicios/roteiro-de-captura.json` | Local (Chromium) | E1 | passou |
| C05 Tela larga | and | N/A | N/A — ainda sem código: o teste entra no PR da plataforma que implementar | — | — | — |
| C05 Tela larga | ios | N/A | N/A — ainda sem código: o teste entra no PR da plataforma que implementar | — | — | — |
| C06 Sessão de outro membro | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-execucao-015.test.tsx` | Local (Vitest) | E1 | passou |
| C06 Sessão de outro membro | and | N/A | N/A — ainda sem código: o teste entra no PR da plataforma que implementar | — | — | — |
| C06 Sessão de outro membro | ios | N/A | N/A — ainda sem código: o teste entra no PR da plataforma que implementar | — | — | — |
| C07 Leitor de tela | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-execucao-015.test.tsx` | Local (Vitest) | E1 | passou |
| C07 Leitor de tela | and | N/A | N/A — ainda sem código: o teste entra no PR da plataforma que implementar | — | — | — |
| C07 Leitor de tela | ios | N/A | N/A — ainda sem código: o teste entra no PR da plataforma que implementar | — | — | — |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-23 | `da03318d4` | Local Linux (nuvem): Vitest (web-app: workouts 310, shell 138, ui-web 94, web-navigation 56), teclado 16 e capturas no Chromium | passou | branch `claude/cartao-continuar` (TRE-04, cartão Continuar no web); PR a abrir |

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
