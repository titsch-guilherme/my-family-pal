---
id: VAL-RF-ALI-CARDAPIO-008
status: rascunho
deriva_de: [01-requisitos-funcionais/02-alimentacao/capacidades/cardapio-semanal/historias-de-usuario]
afeta: []
rf: RF-ALI-CARDAPIO-008
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-31
---

# Validação — RF-ALI-CARDAPIO-008 Navegar entre semanas e consultar semanas passadas

Requisito: [RF-ALI-CARDAPIO-008](../../../../01-requisitos-funcionais/02-alimentacao/capacidades/cardapio-semanal/historias-de-usuario/README.md#rf-ali-cardapio-008--navegar-entre-semanas-e-consultar-semanas-passadas) · capacidade `cardapio-semanal` · matriz: [RF-ALI-CARDAPIO-008](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-ALI-CARDAPIO-008` | `4e5fc71777cafa6f` | — |
| Cenário | `Navegação` | `8182497657fee71e` | — |
| Cenário | `Semana passada` | `c7958c7fdcc86512` | — |
| RN | `RN-ALI-CARDAPIO-011` | `fb092ed6f969ccf0` | — |
| Contrato | `codigo/contratos/nutrition/queries/GetWeeklyMenu.v1.json` | `f039e7e49cbbd721` | — |
| Tela | `alimentacao/Cardapio` | `bf4d544a18ee9da0` | — |
| Componente | `ActionDock` | `8b6041c420c15255` | — |
| Componente | `Avatar` | `6401c9f0d21fa338` | — |
| Componente | `Badge` | `ee6d5a9ea892e214` | — |
| Componente | `Banner` | `ccded58ba9b878c6` | — |
| Componente | `Button` | `14619664fcc3d575` | — |
| Componente | `Card` | `b02205848c0fef54` | — |
| Componente | `Checkbox` | `ea5728feccf3b51b` | — |
| Componente | `Chip` | `e8dd6477845bc4e8` | — |
| Componente | `EmptyState` | `e81b481a75b072a7` | — |
| Componente | `Field` | `d52ff7b13a7cc200` | — |
| Componente | `IconButton` | `9f61e15a74322502` | — |
| Componente | `ListItem` | `e28783b7588ad6d2` | — |
| Componente | `MealCard` | `9641d3c1801d0c47` | — |
| Componente | `NavigationRail` | `4feab1921408b8f9` | — |
| Componente | `ProgressBar` | `0eee6fe36a1ffd6d` | — |
| Componente | `SegmentedControl` | `7abe6fd2d73d2460` | — |
| Componente | `Sheet` | `d93df14393e5f570` | — |
| Componente | `Snackbar` | `40edabe787a2d1cc` | — |
| Componente | `TabBar` | `09a5d97222cbf08e` | — |
| Componente | `TopBar` | `b587f4f3dccd38b7` | — |
| Fluxo | `alimentacao/02-planejar-a-semana` | `16f825fa588a75da` | — |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-ALI-CARDAPIO-008` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Navegação | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-cardapio-008.test.ts` | Local (Vitest) | E1 | passou |
| C01 Navegação | and | unidade | `codigo/apps/app-android/feature/menu/src/test/kotlin/com/myfamilypal/feature/menu/RfAliCardapio008Test.kt` | Local (JVM, Gradle) | E2 | passou |
| C01 Navegação | ios | unidade | `codigo/apps/app-ios/Packages/Features/Menu/Tests/MFPFeatureMenuTests/RfAliCardapio008Tests.swift` | Local (swift test, macOS) | E5 | passou |
| C01 Navegação | web | unidade | `codigo/apps/web-app/modules/menu/tests/rf-ali-cardapio-008.test.tsx` | Local (Vitest) | E1 | passou |
| C02 Semana passada | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-cardapio-008.test.ts` | Local (Vitest) | E1 | passou |
| C02 Semana passada | and | unidade | `codigo/apps/app-android/feature/menu/src/test/kotlin/com/myfamilypal/feature/menu/RfAliCardapio008Test.kt` | Local (JVM, Gradle) | E2 | passou |
| C02 Semana passada | ios | unidade | `codigo/apps/app-ios/Packages/Features/Menu/Tests/MFPFeatureMenuTests/RfAliCardapio008Tests.swift` | Local (swift test, macOS) | E5 | passou |
| C02 Semana passada | web | unidade | `codigo/apps/web-app/modules/menu/tests/rf-ali-cardapio-008.test.tsx` | Local (Vitest) | E1 | passou |
| C03 Deslizar para mudar a semana (decidido em 2026-12-16, DEC-526) | ali | — | N/A — cenário de tela, sem command nem consulta própria no serviço (DEC-117) | — | — | — |
| C03 Deslizar para mudar a semana (decidido em 2026-12-16, DEC-526) | and | unidade | `codigo/apps/app-android/feature/menu/src/test/kotlin/com/myfamilypal/feature/menu/RfAliCardapio008Test.kt` | Local (JVM, Gradle) | E4 | passou |
| C03 Deslizar para mudar a semana (decidido em 2026-12-16, DEC-526) | ios | unidade | `codigo/apps/app-ios/Packages/Features/Menu/Tests/MFPFeatureMenuTests/RfAliCardapio008Tests.swift` | Local (swift test, macOS) | E5 | passou |
| C03 Deslizar para mudar a semana (decidido em 2026-12-16, DEC-526) | web | N/A | N/A — o gesto é só dos apps (tabela de casos de teste); no web, as setas e o seletor mudam a semana | — | — | — |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-13 | `5ce50c16` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#67; anexos em `06-qualidade/auditorias-de-desenvolvimento/02-alimentacao/_local/` |
| E2 | 2026-12-13 | `f9f47d5f` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#67; anexos em `06-qualidade/auditorias-de-desenvolvimento/02-alimentacao/_local/` |
| E3 | 2026-12-23 | `f66b9ae04` | Local (swift test, macOS) | passou | PR titsch-guilherme/my-family-pal#402; anexos em `06-qualidade/auditorias-de-desenvolvimento/02-alimentacao/_local/` |
| E4 | 2026-12-25 | `e8b8f550` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#739; anexos em `06-qualidade/auditorias-de-desenvolvimento/02-alimentacao/_local/` |
| E5 | 2026-12-31 | `98ddc0b6c1` | Local (swift test, macOS e Xcode, simulador de iPhone) | passou | [PR 1062](https://github.com/titsch-guilherme/my-family-pal/pull/1062); Menu 198, Core 206 e capturas do 02 163; o gesto passou para o Core (DIV-2445); jornadas contra dev 02/06 e 02/23, de primeira |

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
