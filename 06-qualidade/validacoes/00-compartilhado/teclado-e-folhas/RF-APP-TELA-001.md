---
id: VAL-RF-APP-TELA-001
status: rascunho
deriva_de: [01-requisitos-funcionais/00-compartilhado/capacidades/teclado-e-folhas/historias-de-usuario]
afeta: [app-android, app-ios, web-app]
rf: RF-APP-TELA-001
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2027-01-01
---

# Validação — RF-APP-TELA-001 Teclado aberto: campo e ação principal visíveis

Requisito: [RF-APP-TELA-001](../../../../01-requisitos-funcionais/00-compartilhado/capacidades/teclado-e-folhas/historias-de-usuario/README.md#rf-app-tela-001--teclado-aberto-campo-e-ação-principal-visíveis) · capacidade `teclado-e-folhas` · matriz: [RF-APP-TELA-001](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-APP-TELA-001` | `7cd22d5cfcf0eeb7` | — |
| Cenário | `Campo no fim do formulário` | `803d6346a2d4cf6e` | — |
| Cenário | `Ação principal com o teclado aberto` | `86ade9cc83eddf04` | — |
| Cenário | `Série do treino durante o descanso` | `b6163f29b226198c` | — |
| Cenário | `Passar para o próximo campo` | `a6e6d8327606ea1a` | — |
| Cenário | `Fonte grande e tela baixa` | `44128a1007cd1320` | — |
| RN | `RN-APP-TELA-001` | `cec8cfdb26e6973e` | — |
| RN | `RN-APP-TELA-002` | `638f81dcca6f136c` | — |
| RN | `RN-APP-TELA-003` | `8d68722c0e0aaada` | — |
| Tela | `compartilhado/TecladoEFolhas` | `dbe1f52bcb35ef41` | — |
| Componente | `ActionDock` | `d67f7589857e9fd0` | — |
| Componente | `Avatar` | `6401c9f0d21fa338` | — |
| Componente | `Button` | `14619664fcc3d575` | — |
| Componente | `Field` | `d52ff7b13a7cc200` | — |
| Componente | `IconButton` | `9f61e15a74322502` | — |
| Componente | `ListItem` | `e28783b7588ad6d2` | — |
| Componente | `NavigationRail` | `4feab1921408b8f9` | — |
| Componente | `RestTimer` | `14d6d0372f28a999` | — |
| Componente | `SetRow` | `9b27b89f868bc0ca` | — |
| Componente | `Sheet` | `3bc0c698c67722db` | — |
| Componente | `TopBar` | `b587f4f3dccd38b7` | — |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-APP-TELA-001` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Campo no fim do formulário | ios | mockado (teste de interface, app Mock no simulador) | `codigo/apps/app-ios/MyFamilyPalMockUITests/KeyboardAndSheetUITests.swift` | Local (Xcode, simulador de iPhone) | E12 | passou |
| C02 Ação principal com o teclado aberto | ios | mockado (teste de interface, app Mock no simulador) | `codigo/apps/app-ios/MyFamilyPalMockUITests/KeyboardAndSheetUITests.swift` | Local (Xcode, simulador de iPhone) | E12 | passou |
| C03 Série do treino durante o descanso | ios | mockado (teste de interface, app Mock no simulador) | `codigo/apps/app-ios/MyFamilyPalMockUITests/KeyboardAndSheetUITests.swift` | Local (Xcode, simulador de iPhone) | E12 | passou |
| C04 Passar para o próximo campo | ios | mockado (teste de interface, app Mock no simulador) | `codigo/apps/app-ios/MyFamilyPalMockUITests/KeyboardAndSheetUITests.swift` | Local (Xcode, simulador de iPhone) | E12 | passou |
| C05 Fonte grande e tela baixa | ios | mockado (teste de interface, app Mock no simulador) | `codigo/apps/app-ios/MyFamilyPalMockUITests/KeyboardAndSheetUITests.swift` | Local (Xcode, simulador de iPhone) | E12 | passou |
| C05 Fonte grande e tela baixa | ios | unidade | `codigo/apps/app-ios/Packages/Core/Tests/MFPDesignSystemTests/SheetAndKeyboardTests.swift` | Local (swift test, macOS) | E12 | passou |
| C06 Avançar no teclado numérico do iPhone | ios | mockado (teste de interface, app Mock no simulador) | `codigo/apps/app-ios/MyFamilyPalMockUITests/KeyboardAndSheetUITests.swift` | Local (Xcode, simulador de iPhone) | E12 | passou |
| C01 Campo no fim do formulário | web | mockado | `codigo/apps/web-app/tooling/check-keyboard.mjs` | Local (Playwright, Chromium com toque) | E3 | passou |
| C02 Ação principal com o teclado aberto | web | mockado | `codigo/apps/web-app/tooling/check-keyboard.mjs` | Local (Playwright, Chromium com toque) | E3 | passou |
| C03 Série do treino durante o descanso | web | mockado | `codigo/apps/web-app/tooling/check-keyboard.mjs` | Local (Playwright, Chromium com toque) | E3 | passou |
| C04 Passar para o próximo campo | web | mockado | `codigo/pacotes/ui-web/tests/keyboard-and-sheets.test.tsx` | Local (Vitest) | E3 | passou |
| C05 Fonte grande e tela baixa | web | mockado | `codigo/apps/web-app/tooling/check-keyboard.mjs` | Local (Playwright, Chromium com toque) | E3 | passou |
| C06 Avançar no teclado numérico do iPhone | web | — | N/A — o caso é só do iPhone: o teclado numérico do iOS não tem tecla de avançar (APP-P-16 e tabela de casos aprovada) | — | — | — |
| C01 Campo no fim do formulário | and | mockado (Robolectric + Compose) | `codigo/apps/app-android/core/designsystem/src/test/kotlin/com/myfamilypal/core/designsystem/components/MfpKeyboardTest.kt` | Local (JVM, Gradle) | E6 | passou |
| C02 Ação principal com o teclado aberto | and | mockado (Robolectric + Compose) | `codigo/apps/app-android/core/designsystem/src/test/kotlin/com/myfamilypal/core/designsystem/components/MfpKeyboardTest.kt` | Local (JVM, Gradle) | E6 | passou |
| C03 Série do treino durante o descanso | and | mockado (Robolectric + Compose) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/RfAppTela001Test.kt` | Local (JVM, Gradle) | E6 | passou |
| C04 Passar para o próximo campo | and | mockado (Robolectric + Compose) | `codigo/apps/app-android/core/designsystem/src/test/kotlin/com/myfamilypal/core/designsystem/components/MfpKeyboardTest.kt` | Local (JVM, Gradle) | E6 | passou |
| C05 Fonte grande e tela baixa | and | mockado (Robolectric + Compose) | `codigo/apps/app-android/core/designsystem/src/test/kotlin/com/myfamilypal/core/designsystem/components/MfpKeyboardTest.kt` | Local (JVM, Gradle) | E6 | passou |
| C05 Fonte grande e tela baixa | and | mockado (Robolectric + Compose) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/RfAppTela001Test.kt` | Local (JVM, Gradle) | E6 | passou |
| C06 Avançar no teclado numérico do iPhone | and | — | N/A — o caso é só do iPhone: o teclado numérico do Android já tem a tecla de avançar (APP-P-16 e tabela de casos aprovada) | — | — | — |
| C07 Celular deitado (decidido em 2026-12-28, DEC-2542) | and | mockado (Robolectric + Compose) | `codigo/apps/app-android/core/designsystem/src/test/kotlin/com/myfamilypal/core/designsystem/components/MfpKeyboardTest.kt` | Local (JVM, Gradle) | E6 | passou |
| C07 Celular deitado (decidido em 2026-12-28, DEC-2542) | and | mockado (Robolectric + Compose) | `codigo/apps/app-android/feature/family/src/test/kotlin/com/myfamilypal/feature/family/RfAppTela001Test.kt` | Local (JVM, Gradle) | E6 | passou |
| C07 Celular deitado (decidido em 2026-12-28, DEC-2542) | and | mockado (Robolectric + Compose) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/sessao/RfAppTela001Test.kt` | Local (JVM, Gradle) | E6 | passou |
| C07 Celular deitado (decidido em 2026-12-28, DEC-2542) | ios | mockado (teste de interface, app Mock no simulador) | `codigo/apps/app-ios/MyFamilyPalMockUITests/KeyboardAndSheetUITests.swift` | Local (Xcode, simulador de iPhone) | E12 | passou |
| C07 Celular deitado (decidido em 2026-12-28, DEC-2542) | web |  |  |  |  |  |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-16 | `ba562c121` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#256; anexos em `06-qualidade/auditorias-de-desenvolvimento/00-compartilhado/_local/` |
| E2 | 2026-12-17 | `f9d5452ae` | Local macOS: Vitest e Chromium | passou | PR titsch-guilherme/my-family-pal#256; web: `check-keyboard.mjs` 16 de 16, com o treino em 360 × 640, 320 × 568 e 375 × 553 (revisão do PR) |
| E3 | 2026-12-17 | `1833398ad` | Local macOS: Vitest e Chromium | passou | PR titsch-guilherme/my-family-pal#256; web: shell 80, família 158, metas 104, alimentos 129, treinos 164, receitas 31, ui-web 84 e navegação 44 testes; `check-keyboard.mjs` com 16 conferências; 28 capturas comparadas, todas acima de 95% |
| E4 | 2026-12-17 | `c851fd8da` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#265; Android unit-jvm neste SHA: módulo 00 com 903 testes e 01 com 1834; módulo 03 com 492 no SHA a7b700224, nenhuma falha; capturas Roborazzi refeitas, inclusive as escuras, e comparadas |
| E5 | 2026-12-17 | `44f1de305` | Local macOS: Xcode, simulador de iPhone e swift test | passou | PR titsch-guilherme/my-family-pal#266; testes de interface do teclado, da folha e da navegação, telas hospedadas e swift test dos pacotes |
| E6 | 2026-12-30 | `bd82ec969` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#1028; todas as suítes do Android neste SHA, com o comando da `ci-app-android`; C05 e C07 com a ação fora do rodapé (`RN-APP-TELA-002`) |
| E7 | 2026-12-30 | `f8ff18c8c2` | Local macOS: Xcode, simuladores iPhone 18 Pro e 18 Pro Max | passou | PR titsch-guilherme/my-family-pal#1033; `KeyboardAndSheetUITests` inteira no Pro Max; C05 e C07, com o `RF-APP-NAV-002` C05, em três rodadas em cada aparelho, sem falha. Uma delas travou por quase 10 minutos e passou (causa não provada, contagens no PR) |
| E8 | 2026-12-30 | `f8ff18c8c2` | Local (swift test, macOS) | passou | PR titsch-guilherme/my-family-pal#1033; Core 201 testes, com os do lugar da ação principal em `SheetAndKeyboardTests` |
| E9 | 2026-12-31 | `98ddc0b6c1` | Local (swift test, macOS) | passou | [PR 1062](https://github.com/titsch-guilherme/my-family-pal/pull/1062); Core 206 testes, com os do lugar da ação principal em `SheetAndKeyboardTests` |
| E10 | 2026-12-31 | `98ddc0b6c1` | Local macOS: Xcode, simuladores iPhone 18 Pro e 18 Pro Max | passou | [PR 1062](https://github.com/titsch-guilherme/my-family-pal/pull/1062); `KeyboardAndSheetUITests` inteira no 18 Pro, com os oito casos novos do C07 (DIV-2593) e o do cardápio depois da DIV-2446; os C07 também no 18 Pro Max, em `aca6b3becc`, e o do cardápio em `8548e4c818`; jornada 00/01 contra dev, de primeira |
| E11 | 2026-12-31 | `a2cb4e4d1e` | Local macOS: swift test e Xcode, simuladores iPhone 18 Pro e 18 Pro Max | passou | [PR 1081](https://github.com/titsch-guilherme/my-family-pal/pull/1081); `KeyboardAndSheetUITests` inteira no 18 Pro, 24 de 24, com o C03 (o descanso em uma linha, DIV-2449) e o C07 da série com o iPhone deitado, que passou também no 18 Pro Max; Core 207 testes |
| E12 | 2027-01-01 | `b196a10239` | Local macOS: swift test e Xcode, simulador iPhone 18 Pro Max | passou | [PR 1142](https://github.com/titsch-guilherme/my-family-pal/pull/1142); `KeyboardAndSheetUITests` inteira, 31 de 31, com o C06 na série do treino em andamento e na folha "Editar séries e descanso"; Core 208 testes; jornada 00/01 contra dev, de primeira, em `0933682b7a` |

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

- O Chromium não abre o teclado do celular: `check-keyboard.mjs` troca a `visualViewport` por uma que encolhe como a do celular; os toques são reais (protocolo do DevTools). A conferência num aparelho com Safari e com Chrome fica para o ambiente `dev`.
- iOS: o C06 saiu do adiamento (DEC-638) depois da r42 do 03, que pôs "Próximo" na carga da série do treino e nenhuma barra nas repetições (SAU-P-50, DIV-2448).
