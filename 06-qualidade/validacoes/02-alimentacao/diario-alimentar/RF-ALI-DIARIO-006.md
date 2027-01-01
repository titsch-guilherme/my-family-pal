---
id: VAL-RF-ALI-DIARIO-006
status: rascunho
deriva_de: [01-requisitos-funcionais/02-alimentacao/capacidades/diario-alimentar/historias-de-usuario]
afeta: []
rf: RF-ALI-DIARIO-006
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-31
---

# Validação — RF-ALI-DIARIO-006 Registrar a refeição planejada no cardápio ("Comi o planejado")

Requisito: [RF-ALI-DIARIO-006](../../../../01-requisitos-funcionais/02-alimentacao/capacidades/diario-alimentar/historias-de-usuario/README.md#rf-ali-diario-006--registrar-a-refeição-planejada-no-cardápio-comi-o-planejado) · capacidade `diario-alimentar` · matriz: [RF-ALI-DIARIO-006](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-ALI-DIARIO-006` | `5b5e6914bc764b8c` | — |
| Cenário | `Comi o planejado` | `1a2bb64b7cb69a1f` | — |
| Cenário | `Comi diferente` | `c6a0cf0c1eb44900` | — |
| Cenário | `Sem cardápio para a refeição` | `22323fb03c688db0` | — |
| Cenário | `Membro sem meta` | `24a70cd98ed6af3a` | — |
| RN | `RN-ALI-DIARIO-007` | `222a23a6b75f66c1` | — |
| Contrato | `codigo/contratos/nutrition/events/DiaryEntriesLogged.v1.json` | `8438bf70eb8ab719` | — |
| Contrato | `codigo/contratos/nutrition/commands/LogPlannedMeal.v1.json` | `1e5d8a306cb5c3dd` | — |
| Tela | `alimentacao/Diario` | `c656e297b6f462f2` | — |
| Componente | `ActionDock` | `8b6041c420c15255` | — |
| Componente | `Avatar` | `6401c9f0d21fa338` | — |
| Componente | `Badge` | `ee6d5a9ea892e214` | — |
| Componente | `Banner` | `ccded58ba9b878c6` | — |
| Componente | `Button` | `14619664fcc3d575` | — |
| Componente | `Chip` | `e8dd6477845bc4e8` | — |
| Componente | `EnergySummary` | `78a26a322201cfa5` | — |
| Componente | `Fab` | `721c3d9673ee8979` | — |
| Componente | `Field` | `d52ff7b13a7cc200` | — |
| Componente | `IconButton` | `9f61e15a74322502` | — |
| Componente | `ListItem` | `e28783b7588ad6d2` | — |
| Componente | `MacroSplit` | `86205948271f3231` | — |
| Componente | `MealLog` | `576660c6f405db86` | — |
| Componente | `NavigationRail` | `4feab1921408b8f9` | — |
| Componente | `NutritionFacts` | `6f65d6a0fe9b0872` | — |
| Componente | `ProgressBar` | `0eee6fe36a1ffd6d` | — |
| Componente | `SegmentedControl` | `7abe6fd2d73d2460` | — |
| Componente | `Sheet` | `d93df14393e5f570` | — |
| Componente | `Snackbar` | `40edabe787a2d1cc` | — |
| Componente | `TabBar` | `09a5d97222cbf08e` | — |
| Componente | `TopBar` | `b587f4f3dccd38b7` | — |
| Fluxo | `alimentacao/01-registrar-no-diario` | `13ded2057ccde397` | — |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-ALI-DIARIO-006` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Comi o planejado | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-diario-006.test.ts` | Local (Vitest) | E1 | passou |
| C01 Comi o planejado | web | unidade | `codigo/apps/web-app/modules/foods/tests/rf-ali-diario-006.test.tsx` | Local (Vitest) | E22 | passou |
| C01 Comi o planejado | and | unidade | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/RfAliDiario006Test.kt` | Local (JVM, Gradle) | E6 | passou |
| C01 Comi o planejado | ios | unidade | `codigo/apps/app-ios/Packages/Features/Foods/Tests/MFPFeatureFoodsTests/RfAliDiario006Tests.swift` | Local (swift test, macOS) | E24 | passou |
| C02 Comi diferente | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-diario-006.test.ts` | Local (Vitest) | E1 | passou |
| C02 Comi diferente | web | unidade | `codigo/apps/web-app/modules/foods/tests/rf-ali-diario-006.test.tsx` | Local (Vitest) | E22 | passou |
| C02 Comi diferente | and | unidade | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/RfAliDiario006Test.kt` | Local (JVM, Gradle) | E6 | passou |
| C02 Comi diferente | ios | unidade | `codigo/apps/app-ios/Packages/Features/Foods/Tests/MFPFeatureFoodsTests/RfAliDiario006Tests.swift` | Local (swift test, macOS) | E24 | passou |
| C03 Sem cardápio para a refeição | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-diario-006.test.ts` | Local (Vitest) | E1 | passou |
| C03 Sem cardápio para a refeição | web | unidade | `codigo/apps/web-app/modules/foods/tests/rf-ali-diario-006.test.tsx` | Local (Vitest) | E22 | passou |
| C03 Sem cardápio para a refeição | and | unidade | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/RfAliDiario006Test.kt` | Local (JVM, Gradle) | E6 | passou |
| C03 Sem cardápio para a refeição | ios | unidade | `codigo/apps/app-ios/Packages/Features/Foods/Tests/MFPFeatureFoodsTests/RfAliDiario006Tests.swift` | Local (swift test, macOS) | E24 | passou |
| C04 Membro sem meta | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-diario-006.test.ts` | Local (Vitest) | E1 | passou |
| C04 Membro sem meta | web | unidade | `codigo/apps/web-app/modules/foods/tests/rf-ali-diario-006.test.tsx` | Local (Vitest) | E22 | passou |
| C04 Membro sem meta | and | unidade | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/RfAliDiario006Test.kt` | Local (JVM, Gradle) | E6 | passou |
| C04 Membro sem meta | ios | unidade | `codigo/apps/app-ios/Packages/Features/Foods/Tests/MFPFeatureFoodsTests/RfAliDiario006Tests.swift` | Local (swift test, macOS) | E24 | passou |
| C05 Trocar um item (decidido em 2026-12-16, DEC-526) | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-diario-006.test.ts` | Local (Vitest) | E3 | passou |
| C05 Trocar um item (decidido em 2026-12-16, DEC-526) | web | unidade | `codigo/apps/web-app/modules/foods/tests/rf-ali-diario-006.test.tsx` | Local (Vitest) | E22 | passou |
| C05 Trocar um item (decidido em 2026-12-16, DEC-526) | and | unidade | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/HttpFoodsGatewayTest.kt` | Local (JVM, Gradle) | E10 | passou |
| C05 Trocar um item (decidido em 2026-12-16, DEC-526) | and | unidade | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/RfAliDiario006Test.kt` | Local (JVM, Gradle) | E10 | passou |
| C05 Trocar um item (decidido em 2026-12-16, DEC-526) | ios | unidade | `codigo/apps/app-ios/Packages/Features/Foods/Tests/MFPFeatureFoodsTests/RfAliDiario006Tests.swift` | Local (swift test, macOS) | E24 | passou |
| C06 Refeição que já tem registro (decidido em 2026-12-27, DEC-2363) | ali | N/A | N/A — oferecer ou não o botão é da tela; o serviço registra o que ela envia | — | — | — |
| C06 Refeição que já tem registro (decidido em 2026-12-27, DEC-2363) | and | unidade | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/RfAliDiario006Test.kt` | Local (JVM, Gradle) | E16 | passou |
| C06 Refeição que já tem registro (decidido em 2026-12-27, DEC-2363) | web | unidade | `codigo/apps/web-app/modules/foods/tests/rf-ali-diario-006.test.tsx` | Local (Vitest) | E22 | passou |
| C06 Refeição que já tem registro (decidido em 2026-12-27, DEC-2363) | ios | unidade | `codigo/apps/app-ios/Packages/Features/Foods/Tests/MFPFeatureFoodsTests/RfAliDiario006Tests.swift` | Local (swift test, macOS) | E24 | passou |
| C07 Item com restrição (decidido em 2026-12-28, DEC-2544) | and | unidade | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/RnAliDiario012VariosTest.kt` | Local (JVM, Gradle) | E19 | passou |
| C07 Item com restrição (decidido em 2026-12-28, DEC-2544) | ios | unidade | `codigo/apps/app-ios/Packages/Features/Foods/Tests/MFPFeatureFoodsTests/RfAliDiario006Tests.swift` | Local (swift test, macOS) | E24 | passou |
| C07 Item com restrição (decidido em 2026-12-28, DEC-2544) | ali | N/A | N/A — o aviso é da tela; o serviço registra o que ela envia | — | — | — |
| C07 Item com restrição (decidido em 2026-12-28, DEC-2544) | web | unidade | `codigo/apps/web-app/modules/foods/tests/rf-ali-diario-006.test.tsx` | Local (Vitest) | E22 | passou |
| C07 Item com restrição (decidido em 2026-12-28, DEC-2544) | web | E2E caixa preta (Playwright, contra dev) | `codigo/e2e-web/journeys/02-alimentacao/23-planejado-no-diario-e-metas.spec.mjs` | dev | E18 | passou |
| C08 Prato que saiu do catálogo | and | unidade | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/RnAliDiario012VariosTest.kt` | Local (JVM, Gradle) | E26 | passou |
| C08 Prato que saiu do catálogo | ios | unidade | `codigo/apps/app-ios/Packages/Features/Foods/Tests/MFPFeatureFoodsTests/RfAliDiario006Tests.swift` | Local (swift test, macOS) | E28 | passou |
| C08 Prato que saiu do catálogo | web | unidade | `codigo/apps/web-app/modules/foods/tests/rf-ali-diario-006.test.tsx` | Local (Vitest) | E22 | passou |
| C08 Prato que saiu do catálogo | web | E2E caixa preta (Playwright, contra dev) | `codigo/e2e-web/journeys/02-alimentacao/21-receita-em-uso.spec.mjs` | dev | E23 | passou |
| C08 Prato que saiu do catálogo | ali | — | N/A — cenário só de tela: a tabela de casos do RF o dá aos três apps | — | — | — |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-13 | `5ce50c16` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#67; anexos em `06-qualidade/auditorias-de-desenvolvimento/02-alimentacao/_local/` |
| E2 | 2026-12-13 | `f9f47d5f` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#67; anexos em `06-qualidade/auditorias-de-desenvolvimento/02-alimentacao/_local/` |
| E3 | 2026-12-20 | `973c498bf` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#388; anexos em `06-qualidade/auditorias-de-desenvolvimento/02-alimentacao/_local/` |
| E4 | 2026-12-20 | `3e810839c` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#388; anexos em `06-qualidade/auditorias-de-desenvolvimento/02-alimentacao/_local/` |
| E5 | 2026-12-25 | `413c6c98c` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#708; anexos em `06-qualidade/auditorias-de-desenvolvimento/02-alimentacao/_local/` |
| E6 | 2026-12-25 | `61375619a` | Nuvem (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#708; suíte `app-android/unit-jvm` do 02: 2463 testes, nenhuma falha; inclui a troca acima de mil gramas |
| E7 | 2026-12-23 | `f66b9ae04` | Local (swift test, macOS) | passou | PR titsch-guilherme/my-family-pal#402; anexos em `06-qualidade/auditorias-de-desenvolvimento/02-alimentacao/_local/` |
| E8 | 2026-12-25 | `fc03f00e` | Local (Vitest, nuvem) | passou | PR titsch-guilherme/my-family-pal#759; o limite de 10.000 vale para a quantidade guardada; foods 242, recipes 66, menu 112, teclado 16 |
| E9 | 2026-12-25 | `fa7af781` | Local (Vitest, nuvem) | passou | PR titsch-guilherme/my-family-pal#759, correção da revisão: a quantidade entra no campo sem separador de milhar; foods 242, recipes 67, menu 112, teclado 16 |
| E10 | 2026-12-25 | `ac00bd08` | Local (JVM, Gradle, nuvem) | passou | PR titsch-guilherme/my-family-pal#755; no Android, uma troca acima de 10.000 pede outra quantidade; suíte com 2.852 testes |
| E11 | 2026-12-25 | `c832f59f2` | Local (swift test, macOS) | passou | PR titsch-guilherme/my-family-pal#751; a sugestão entra no campo sem separador de milhar e a troca acima de 10.000 pede outra quantidade; pacote `Foods` do app-ios 192 de 192 |
| E12 | 2026-12-25 | `e373f1814` | Local (swift test, macOS) | passou | PR titsch-guilherme/my-family-pal#751; com a main depois dos PRs 752 e 756; pacote `Foods` do app-ios 198 de 198 |
| E13 | 2026-12-28 | `9709dda5ba` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#969; anexos em `06-qualidade/auditorias-de-desenvolvimento/02-alimentacao/_local/` |
| E14 | 2026-12-28 | `3c0307b525` | Local (swift test, macOS) | passou | PR titsch-guilherme/my-family-pal#984; o alimento registrado no lugar do planejado vai com o idioma do app (DIV-2135); pacote `Foods` do app-ios 281 de 281 |
| E15 | 2026-12-28 | `af8cd7cae0` | Local (swift test, macOS) | passou | PR titsch-guilherme/my-family-pal#998; anexos em `06-qualidade/auditorias-de-desenvolvimento/02-alimentacao/_local/` |
| E16 | 2026-12-28 | `f13ecd74c14bee80312d0f363cf9312efc1b8e5c` | Local (JVM, Gradle, nuvem) | passou | PR titsch-guilherme/my-family-pal#1011: suíte do módulo 02 inteira no Android, 4.216 testes sem falha; anexos em `06-qualidade/auditorias-de-desenvolvimento/02-alimentacao/_local/` |
| E17 | 2026-12-30 | `43794e2dca` | Local (Vitest, nuvem) | passou | PR titsch-guilherme/my-family-pal#1034; aviso de restrição em "Registrar tudo" (DIV-2472); suíte `foods` do web-app 356 de 356 |
| E18 | 2026-12-30 | `d782723da1` | dev | passou | PR titsch-guilherme/my-family-pal#1034; site e API de dev (entrega `3ed54d8f`): jornada web `23-planejado-no-diario-e-metas` passou inteira, com o C07 de um item (DEC-2592) |
| E19 | 2026-12-30 | `53e05ba78d` | Local (JVM, Gradle, nuvem) | passou | PR titsch-guilherme/my-family-pal#1047; aviso de restrição em "Registrar tudo" (DIV-2472); suíte do módulo 02 no Android, 4.286 testes sem falha |
| E20 | 2026-12-31 | `d4ebf4f71c` | Local (swift test, macOS) | passou | PR titsch-guilherme/my-family-pal#1079; aviso de restrição em "Registrar tudo" (DIV-2472); pacote `Foods` do app-ios 340 de 340 |
| E21 | 2026-12-31 | `02e226940e` | dev (Maestro, simulador iPhone 18 Pro Max, iOS 27.2) | passou | PR titsch-guilherme/my-family-pal#1079: jornadas 02/07, 02/28 e 02/34 passaram inteiras |
| E22 | 2026-12-31 | `8d71f5478f` | Local (Vitest e Chromium, nuvem) | passou | [PR 1096](https://github.com/titsch-guilherme/my-family-pal/pull/1096); web-app: foods 366, sem falha; o prato que saiu do catálogo pede confirmação (r37) |
| E23 | 2026-12-31 | `9e3fa1a7b3` | dev | passou | [PR 1116](https://github.com/titsch-guilherme/my-family-pal/pull/1116); site e API de dev (entrega `be40f0c5ab`): jornada web `21-receita-em-uso` passou inteira; o prato sem receita nem ingrediente no catálogo pede confirmação e registra com os valores do cardápio |
| E24 | 2026-12-31 | `339b12f8cc` | Local (swift test, macOS) | passou | PR titsch-guilherme/my-family-pal#1101; com letra de acessibilidade, quantidade e medida uma abaixo da outra (o mesmo caso da DIV-2477, do Android); pacote `Foods` do app-ios 341 de 341 |
| E25 | 2026-12-31 | `339b12f8cc` | dev (Maestro, simulador iPhone 18 Pro Max, iOS 27.2) | passou | PR titsch-guilherme/my-family-pal#1101; jornadas 02/07 e 02/34 passaram inteiras; a 02/28 perdeu um toque na primeira vez, com o Mac sobrecarregado, e passou inteira na repetição |
| E26 | 2026-12-31 | `3e432f0549` | Local (Gradle, JDK 25, nuvem) | passou | PR titsch-guilherme/my-family-pal#1114; suíte do Android inteira, sem falha; telas novas da r37 (ALI-P-68 a 74) no app Android |
| E27 | 2026-12-31 | `3e432f0549` | dev (Maestro, emulador Android) | passou | PR titsch-guilherme/my-family-pal#1114; jornadas 02/07 (MMB), 02/28 e 02/34 (Air) passaram inteiras |
| E28 | 2026-12-31 | `538c3a8b8b` | Local (swift test, macOS) | passou | PR titsch-guilherme/my-family-pal#1127; prato fora do catálogo avisa e deixa registrar; pacote `Foods` do app-ios 354 de 354 |
| E29 | 2026-12-31 | `483dabb68c` | dev (Maestro, simulador do iPhone) | passou | PR titsch-guilherme/my-family-pal#1127; jornadas 02/28 (com o C08) e 02/34 passaram inteiras na primeira vez; a 02/07 falhou duas vezes por passos do roteiro, que tocavam sob a barra de status e atrás das abas, e passou inteira em `538c3a8b8b` |
| E30 | 2026-12-31 | `4b91879721` | dev (Maestro, emulador Android) | passou | PR titsch-guilherme/my-family-pal#1129; jornada 02/38, com o prato que saiu do catálogo (C08), passou inteira, no lote com os PRs 1127 e 1128 |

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
