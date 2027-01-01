---
id: VAL-RF-APP-TELA-002
status: rascunho
deriva_de: [01-requisitos-funcionais/00-compartilhado/capacidades/teclado-e-folhas/historias-de-usuario]
afeta: [app-android, app-ios, web-app]
rf: RF-APP-TELA-002
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2027-01-01
---

# Validação — RF-APP-TELA-002 Folha que fecha ao arrastar e acompanha o teclado

Requisito: [RF-APP-TELA-002](../../../../01-requisitos-funcionais/00-compartilhado/capacidades/teclado-e-folhas/historias-de-usuario/README.md#rf-app-tela-002--folha-que-fecha-ao-arrastar-e-acompanha-o-teclado) · capacidade `teclado-e-folhas` · matriz: [RF-APP-TELA-002](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-APP-TELA-002` | `8ca19abf7a5601f0` | E6 |
| Cenário | `Arrastar para fechar` | `727820a1770bd73c` | E6 |
| Cenário | `Desistir de arrastar` | `f8c38f55e657be8e` | E6 |
| Cenário | `Folha com conteúdo rolado` | `63fecb2c76f88901` | E6 |
| Cenário | `Campo dentro da folha` | `ad0738aebf23e815` | E6 |
| Cenário | `Enviando` | `59f66da9c85cb140` | E6 |
| Cenário | `Alteração não salva` | `e63ee4f74ccfb900` | E6 |
| Cenário | `Fechar sem arrastar` | `1761a293049fafa7` | E6 |
| Cenário | `Só uma escolha mudou` | `cc1bd0ffa6f76c77` | E6 |
| RN | `RN-APP-TELA-004` | `6fca334e0ab01e3c` | E6 |
| RN | `RN-APP-TELA-005` | `3454b726c8d26229` | E6 |
| RN | `RN-APP-TELA-006` | `b44c2e2af0ef3569` | E6 |
| RN | `RN-APP-TELA-007` | `1576c09961fa6275` | E6 |
| Tela | `compartilhado/TecladoEFolhas` | `4f78f8fc22a904d1` | E6 |
| Componente | `ActionDock` | `d67f7589857e9fd0` | E6 |
| Componente | `Avatar` | `6401c9f0d21fa338` | E6 |
| Componente | `Banner` | `ccded58ba9b878c6` | E6 |
| Componente | `Button` | `14619664fcc3d575` | E6 |
| Componente | `Checkbox` | `ea5728feccf3b51b` | E6 |
| Componente | `Field` | `d52ff7b13a7cc200` | E6 |
| Componente | `IconButton` | `9f61e15a74322502` | E6 |
| Componente | `ListItem` | `e28783b7588ad6d2` | E6 |
| Componente | `NavigationRail` | `6018bfc482d1154d` | E6 |
| Componente | `RestTimer` | `863e1849bde4e57a` | E6 |
| Componente | `SetRow` | `7ca14cadeb36cf5c` | E6 |
| Componente | `Sheet` | `3bc0c698c67722db` | E6 |
| Componente | `TopBar` | `b587f4f3dccd38b7` | E6 |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-APP-TELA-002` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Arrastar para fechar | ios | mockado (teste de interface, app Mock no simulador) | `codigo/apps/app-ios/MyFamilyPalMockUITests/KeyboardAndSheetUITests.swift` | Local (Xcode, simulador de iPhone) | E6 | passou |
| C02 Desistir de arrastar | ios | mockado (teste de interface, app Mock no simulador) | `codigo/apps/app-ios/MyFamilyPalMockUITests/KeyboardAndSheetUITests.swift` | Local (Xcode, simulador de iPhone) | E6 | passou |
| C03 Folha com conteúdo rolado | ios | mockado (teste de interface, app Mock no simulador) | `codigo/apps/app-ios/MyFamilyPalMockUITests/KeyboardAndSheetUITests.swift` | Local (Xcode, simulador de iPhone) | E6 | passou |
| C04 Campo dentro da folha | ios | mockado (teste de interface, app Mock no simulador) | `codigo/apps/app-ios/MyFamilyPalMockUITests/KeyboardAndSheetUITests.swift` | Local (Xcode, simulador de iPhone) | E6 | passou |
| C05 Enviando | ios | mockado (teste de interface, app Mock no simulador) | `codigo/apps/app-ios/MyFamilyPalMockUITests/KeyboardAndSheetUITests.swift` | Local (Xcode, simulador de iPhone) | E6 | passou |
| C05 Enviando | ios | unidade | `codigo/apps/app-ios/Packages/Core/Tests/MFPDesignSystemTests/SheetAndKeyboardTests.swift` | Local (swift test, macOS) | E6 | passou |
| C06 Alteração não salva | ios | mockado (teste de interface, app Mock no simulador) | `codigo/apps/app-ios/MyFamilyPalMockUITests/KeyboardAndSheetUITests.swift` | Local (Xcode, simulador de iPhone) | E6 | passou |
| C06 Alteração não salva | ios | unidade | `codigo/apps/app-ios/Packages/Core/Tests/MFPDesignSystemTests/SheetAndKeyboardTests.swift` | Local (swift test, macOS) | E6 | passou |
| C07 Fechar sem arrastar | ios | mockado (teste de interface, app Mock no simulador) | `codigo/apps/app-ios/MyFamilyPalMockUITests/KeyboardAndSheetUITests.swift` | Local (Xcode, simulador de iPhone) | E6 | passou |
| C07 Fechar sem arrastar | ios | unidade | `codigo/apps/app-ios/Packages/Core/Tests/MFPDesignSystemTests/SheetAndKeyboardTests.swift` | Local (swift test, macOS) | E6 | passou |
| C08 Só uma escolha mudou | ios | mockado (teste de interface, app Mock no simulador) | `codigo/apps/app-ios/MyFamilyPalMockUITests/KeyboardAndSheetUITests.swift` | Local (Xcode, simulador de iPhone) | E6 | passou |
| C08 Só uma escolha mudou | ios | unidade | `codigo/apps/app-ios/Packages/Core/Tests/MFPDesignSystemTests/SheetAndKeyboardTests.swift` | Local (swift test, macOS) | E6 | passou |
| C01 Arrastar para fechar | web | mockado | `codigo/apps/web-app/tooling/check-keyboard.mjs` | Local (Playwright, Chromium com toque) | E3 | passou |
| C02 Desistir de arrastar | web | mockado | `codigo/apps/web-app/tooling/check-keyboard.mjs` | Local (Playwright, Chromium com toque) | E3 | passou |
| C03 Folha com conteúdo rolado | web | mockado | `codigo/apps/web-app/tooling/check-keyboard.mjs` | Local (Playwright, Chromium com toque) | E3 | passou |
| C04 Campo dentro da folha | web | mockado | `codigo/apps/web-app/tooling/check-keyboard.mjs` | Local (Playwright, Chromium com toque) | E3 | passou |
| C05 Enviando | web | mockado | `codigo/pacotes/ui-web/tests/keyboard-and-sheets.test.tsx` | Local (Vitest) | E3 | passou |
| C05 Enviando | web | mockado | `codigo/apps/web-app/modules/goals/tests/rf-app-tela-002.test.tsx` | Local (Vitest) | E3 | passou |
| C05 Enviando | web | mockado | `codigo/apps/web-app/modules/foods/tests/rf-app-tela-002.test.tsx` | Local (Vitest) | E3 | passou |
| C06 Alteração não salva | web | mockado | `codigo/pacotes/ui-web/tests/keyboard-and-sheets.test.tsx` | Local (Vitest) | E3 | passou |
| C06 Alteração não salva | web | mockado | `codigo/apps/web-app/modules/goals/tests/rf-app-tela-002.test.tsx` | Local (Vitest) | E3 | passou |
| C07 Fechar sem arrastar | web | mockado | `codigo/pacotes/ui-web/tests/keyboard-and-sheets.test.tsx` | Local (Vitest) | E3 | passou |
| C08 Só uma escolha mudou | web | mockado | `codigo/pacotes/ui-web/tests/keyboard-and-sheets.test.tsx` | Local (Vitest) | E3 | passou |
| C08 Só uma escolha mudou | web | mockado | `codigo/apps/web-app/modules/menu/tests/rf-app-tela-002.test.tsx` | Local (Vitest) | E3 | passou |
| C08 Só uma escolha mudou | web | mockado | `codigo/apps/web-app/modules/workouts/tests/rf-app-tela-002.test.tsx` | Local (Vitest) | E3 | passou |
| C01 Arrastar para fechar | and | mockado (Robolectric + Compose) | `codigo/apps/app-android/core/designsystem/src/test/kotlin/com/myfamilypal/core/designsystem/components/MfpSheetTest.kt` | Local (JVM, Gradle) | E4 | passou |
| C02 Desistir de arrastar | and | mockado (Robolectric + Compose) | `codigo/apps/app-android/core/designsystem/src/test/kotlin/com/myfamilypal/core/designsystem/components/MfpSheetTest.kt` | Local (JVM, Gradle) | E4 | passou |
| C03 Folha com conteúdo rolado | and | mockado (Robolectric + Compose) | `codigo/apps/app-android/core/designsystem/src/test/kotlin/com/myfamilypal/core/designsystem/components/MfpSheetTest.kt` | Local (JVM, Gradle) | E4 | passou |
| C04 Campo dentro da folha | and | mockado (Robolectric + Compose) | `codigo/apps/app-android/core/designsystem/src/test/kotlin/com/myfamilypal/core/designsystem/components/MfpSheetTest.kt` | Local (JVM, Gradle) | E4 | passou |
| C05 Enviando | and | mockado (Robolectric + Compose) | `codigo/apps/app-android/core/designsystem/src/test/kotlin/com/myfamilypal/core/designsystem/components/MfpSheetTest.kt` | Local (JVM, Gradle) | E4 | passou |
| C05 Enviando | and | mockado (Robolectric + Compose) | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/RfAppTela002Test.kt` | Local (JVM, Gradle) | E5 | passou |
| C05 Enviando | and | mockado (Robolectric + Compose) | `codigo/apps/app-android/feature/menu/src/test/kotlin/com/myfamilypal/feature/menu/RfAppTela002Test.kt` | Local (JVM, Gradle) | E5 | passou |
| C05 Enviando | and | mockado (Robolectric + Compose) | `codigo/apps/app-android/feature/goals/src/test/kotlin/com/myfamilypal/feature/goals/RfAppTela002Test.kt` | Local (JVM, Gradle) | E5 | passou |
| C06 Alteração não salva | and | mockado (Robolectric + Compose) | `codigo/apps/app-android/core/designsystem/src/test/kotlin/com/myfamilypal/core/designsystem/components/MfpSheetTest.kt` | Local (JVM, Gradle) | E4 | passou |
| C07 Fechar sem arrastar | and | mockado (Robolectric + Compose) | `codigo/apps/app-android/core/designsystem/src/test/kotlin/com/myfamilypal/core/designsystem/components/MfpSheetTest.kt` | Local (JVM, Gradle) | E4 | passou |
| C08 Só uma escolha mudou | and | mockado (Robolectric + Compose) | `codigo/apps/app-android/core/designsystem/src/test/kotlin/com/myfamilypal/core/designsystem/components/MfpSheetTest.kt` | Local (JVM, Gradle) | E4 | passou |
| C08 Só uma escolha mudou | and | mockado (Robolectric + Compose) | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/RfSauTreino011Test.kt` | Local (JVM, Gradle) | E4 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-16 | `ba562c121` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#256; anexos em `06-qualidade/auditorias-de-desenvolvimento/00-compartilhado/_local/` |
| E2 | 2026-12-17 | `f9d5452ae` | Local macOS: Vitest e Chromium | passou | PR titsch-guilherme/my-family-pal#256; web: folhas de medida, diário e refeição não fecham durante o envio (`goals` 103 e `foods` 129 testes, revisão do PR) |
| E3 | 2026-12-17 | `1833398ad` | Local macOS: Vitest e Chromium | passou | PR titsch-guilherme/my-family-pal#256; web: shell 80, família 158, metas 104, alimentos 129, treinos 164, receitas 31, ui-web 84 e navegação 44 testes; `check-keyboard.mjs` com 16 conferências; 28 capturas comparadas, todas acima de 95% |
| E4 | 2026-12-17 | `c851fd8da` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#265; Android unit-jvm neste SHA: módulo 00 com 903 testes e 01 com 1834; módulo 03 com 492 no SHA a7b700224, nenhuma falha; capturas Roborazzi refeitas, inclusive as escuras, e comparadas |
| E5 | 2026-12-17 | `72b7616f0` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#285; as folhas que enviam no diário, no cardápio e nas medidas ficam abertas até o serviço responder; alimentos 596, cardápio 107 e objetivos 177 testes, nenhuma falha |
| E6 | 2026-12-17 | `44f1de305` | Local macOS: Xcode, simulador de iPhone e swift test | passou | PR titsch-guilherme/my-family-pal#266; testes de interface do teclado, da folha e da navegação, telas hospedadas e swift test dos pacotes |

## 3. RNF verificados junto

| RNF | Como foi verificado | Execução | Resultado |
|---|---|---|---|

## 4. Revalidações

Uma linha por rodada, escrita pelo `validacao.py revalidar` (`V1` = validação inicial).

| Rodada | Data | Artefatos alterados | Critérios reexecutados | Sem impacto (motivo) | Execução |
|---|---|---|---|---|---|
| V1 | 2026-12-17 | validação inicial | C01, C02, C03, C04, C05, C06, C07, C08 | — | E6 |
| V2 | 2027-01-01 | Tela `compartilhado/TecladoEFolhas` f256488a→4f78f8fc | — | C01: no protótipo só o menu mudou (DEC-2750), e o resto da tela é igual em todos os estados e tamanhos; C02: no protótipo só o menu mudou (DEC-2750), e o resto da tela é igual em todos os estados e tamanhos; C03: no protótipo só o menu mudou (DEC-2750), e o resto da tela é igual em todos os estados e tamanhos; C04: no protótipo só o menu mudou (DEC-2750), e o resto da tela é igual em todos os estados e tamanhos; C05: no protótipo só o menu mudou (DEC-2750), e o resto da tela é igual em todos os estados e tamanhos; C06: no protótipo só o menu mudou (DEC-2750), e o resto da tela é igual em todos os estados e tamanhos; C07: no protótipo só o menu mudou (DEC-2750), e o resto da tela é igual em todos os estados e tamanhos; C08: no protótipo só o menu mudou (DEC-2750), e o resto da tela é igual em todos os estados e tamanhos | E6 |

## 5. Critérios retirados

Cenários removidos da história. A linha sai da tabela 1 e fica aqui com a última prova.

| Critério retirado | Retirado em | Rodada | Última execução | Resultado |
|---|---|---|---|---|

## 6. Desvios e observações

Nenhum.

- O Chromium não abre o teclado do celular: `check-keyboard.mjs` troca a `visualViewport` por uma que encolhe como a do celular; os toques são reais (protocolo do DevTools). A conferência num aparelho com Safari e com Chrome fica para o ambiente `dev`.
- "Voltar do sistema" (C07) é do Android; no web valem "Fechar" e Esc, como diz o componente Sheet.
- No web, "Renomear a família" é um Dialog (tela aprovada do módulo 01), que não se arrasta; o C04 foi provado na folha "Registrar peso".
