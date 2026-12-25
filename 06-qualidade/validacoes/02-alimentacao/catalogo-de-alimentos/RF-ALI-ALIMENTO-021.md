---
id: VAL-RF-ALI-ALIMENTO-021
status: rascunho
deriva_de: [01-requisitos-funcionais/02-alimentacao/capacidades/catalogo-de-alimentos/historias-de-usuario]
afeta: []
rf: RF-ALI-ALIMENTO-021
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-25
---

# Validação — RF-ALI-ALIMENTO-021 Dividir o alimento composto em porções

Requisito: [RF-ALI-ALIMENTO-021](../../../../01-requisitos-funcionais/02-alimentacao/capacidades/catalogo-de-alimentos/historias-de-usuario/README.md#rf-ali-alimento-021--dividir-o-alimento-composto-em-porções) · capacidade `catalogo-de-alimentos` · matriz: [RF-ALI-ALIMENTO-021](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-ALI-ALIMENTO-021` | `95b06425c92ca68d` | — |
| Cenário | `Panela dividida em porções` | `4de5dcade150163f` | — |
| Cenário | `Registrar uma porção no diário` | `60de922617e7a6b7` | — |
| Cenário | `Uma porção quando nada é informado` | `c855afa3b56e6d1a` | — |
| Cenário | `Mudar as porções de um alimento que já existe` | `bae57f26c8c3eba3` | — |
| Cenário | `Número de porções inválido` | `bc8e4b859295999c` | — |
| Cenário | `Só a parte da porção na lista de compras` | `42764152571fec5e` | — |
| RN | `RN-ALI-ALIMENTO-023` | `c4f6e4145675ed4c` | — |
| Contrato | `codigo/contratos/nutrition/commands/CreateCompositeFood.v1.json` | `6bfc0beff2ed4542` | — |
| Contrato | `codigo/contratos/nutrition/queries/GetFood.v1.json` | `26b293bf63b451fd` | — |
| Contrato | `codigo/contratos/nutrition/commands/UpdateCompositeFood.v1.json` | `683d21d668c19c25` | — |
| Tela | `alimentacao/Alimentos` | `fa94ae5e082c454e` | — |
| Componente | `ActionDock` | `d67f7589857e9fd0` | — |
| Componente | `Badge` | `ee6d5a9ea892e214` | — |
| Componente | `Banner` | `ccded58ba9b878c6` | — |
| Componente | `Button` | `14619664fcc3d575` | — |
| Componente | `Checkbox` | `ea5728feccf3b51b` | — |
| Componente | `Chip` | `7b4bc821aeb40fc0` | — |
| Componente | `EmptyState` | `e81b481a75b072a7` | — |
| Componente | `Fab` | `721c3d9673ee8979` | — |
| Componente | `Field` | `d52ff7b13a7cc200` | — |
| Componente | `FoodItem` | `5f00a26c7b5ea326` | — |
| Componente | `IconButton` | `9f61e15a74322502` | — |
| Componente | `ListItem` | `e28783b7588ad6d2` | — |
| Componente | `MacroSplit` | `86205948271f3231` | — |
| Componente | `NavigationRail` | `6018bfc482d1154d` | — |
| Componente | `NutritionFacts` | `6f65d6a0fe9b0872` | — |
| Componente | `SegmentedControl` | `7abe6fd2d73d2460` | — |
| Componente | `Sheet` | `3bc0c698c67722db` | — |
| Componente | `Snackbar` | `4043294fb5739ed8` | — |
| Componente | `TabBar` | `09a5d97222cbf08e` | — |
| Componente | `TopBar` | `b587f4f3dccd38b7` | — |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-ALI-ALIMENTO-021` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Panela dividida em porções | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-alimento-021.test.ts` | Local (Vitest) | E1 | passou |
| C02 Registrar uma porção no diário | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-alimento-021.test.ts` | Local (Vitest) | E1 | passou |
| C03 Uma porção quando nada é informado | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-alimento-021.test.ts` | Local (Vitest) | E1 | passou |
| C04 Mudar as porções de um alimento que já existe | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-alimento-021.test.ts` | Local (Vitest) | E1 | passou |
| C05 Número de porções inválido | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-alimento-021.test.ts` | Local (Vitest) | E1 | passou |
| C06 Só a parte da porção na lista de compras | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-alimento-021.test.ts` | Local (Vitest) | E1 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-25 | `3ce1a9a66` | Local (Vitest) | passou | branch `claude/project-thread-u0ky2k` (PR das porções do composto no serviço): command-side (430) e query-side (346) do `servico-alimentacao` e contratos (625) |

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
