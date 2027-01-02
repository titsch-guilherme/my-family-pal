---
id: VAL-RF-IDF-MEMBRO-012
status: rascunho
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia/capacidades/cadastro-de-membros/historias-de-usuario]
afeta: [servico-identidade-familia, web-app]
rf: RF-IDF-MEMBRO-012
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2027-01-02
---

# Validação — RF-IDF-MEMBRO-012 Unidades de medida do usuário (modos simples e granular)

Requisito: [RF-IDF-MEMBRO-012](../../../../01-requisitos-funcionais/01-identidade-e-familia/capacidades/cadastro-de-membros/historias-de-usuario/README.md#rf-idf-membro-012--unidades-de-medida-do-usuário) · capacidade `cadastro-de-membros` · matriz: [RF-IDF-MEMBRO-012](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-IDF-MEMBRO-012` | `8ff5e715b5d9d536` | — |
| Cenário | `Padrão segue o idioma` | `c1d5d41e6e7ffbbb` | — |
| Cenário | `Modo simples` | `ce3fc2faf959c60e` | — |
| Cenário | `Modo granular` | `3a16bdaa22fac574` | — |
| Cenário | `Mudar a unidade não muda o valor guardado` | `950cab370e853361` | — |
| Cenário | `Ida e volta sem perda` | `94d5ca9b3fcea32e` | — |
| Cenário | `Unidade vale para os dados de outros membros` | `4059886f80214748` | — |
| Cenário | `Assistente muda as unidades a pedido` | `e15dd82e1820efbb` | — |
| RN | `RN-IDF-MEMBRO-017` | `dfe5db9bc64db617` | — |
| RN | `RN-IDF-MEMBRO-018` | `73b1eb3e62d71374` | — |
| RN | `RN-IDF-MEMBRO-019` | `4acaa53a93073653` | — |
| Contrato | `codigo/contratos/family/queries/GetMyPreferences.v1.json` | `9ec3e07a675f8509` | — |
| Contrato | `codigo/contratos/family/commands/UpdateMyPreferences.v1.json` | `0064ea24c3086f5b` | — |
| Tela | `identidade-e-familia/PerfilAdulto` | `b56b3a4305d54ac9` | — |
| Tela | `identidade-e-familia/Preferencias` | `13acab7c0159a51c` | — |
| Componente | `Avatar` | `6401c9f0d21fa338` | — |
| Componente | `Badge` | `ee6d5a9ea892e214` | — |
| Componente | `Banner` | `ccded58ba9b878c6` | — |
| Componente | `Button` | `14619664fcc3d575` | — |
| Componente | `Card` | `45548f5420e11dbb` | — |
| Componente | `Checkbox` | `ea5728feccf3b51b` | — |
| Componente | `Field` | `d52ff7b13a7cc200` | — |
| Componente | `IconButton` | `9f61e15a74322502` | — |
| Componente | `ListItem` | `e28783b7588ad6d2` | — |
| Componente | `NavigationRail` | `6018bfc482d1154d` | — |
| Componente | `SegmentedControl` | `7abe6fd2d73d2460` | — |
| Componente | `Sheet` | `3bc0c698c67722db` | — |
| Componente | `TopBar` | `b587f4f3dccd38b7` | — |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-IDF-MEMBRO-012` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Padrão segue o idioma | id-fam | unitário (handlers + DynamoDB em memória) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/adr-0082-idioma-e-unidades.test.ts` | Local (Vitest) | E1 | passou |
| C01 Padrão segue o idioma | web | unitário (lógica, Vitest) | `codigo/pacotes/web-navigation/tests/units.test.ts` | Local (Vitest) | E2 | passou |
| C01 Padrão segue o idioma | web | mockado (tela com gateway em memória, jsdom) | `codigo/apps/web-app/modules/family/tests/rf-idf-preferencias.test.tsx` | Local (Vitest) | E2 | passou |
| C01 Padrão segue o idioma | and | unidade (store de preferências e conversão) | `codigo/apps/app-android/core/navigation/src/test/kotlin/com/myfamilypal/core/navigation/LanguageAndUnitsTest.kt` | Local (JVM, Gradle) | E3 | passou |
| C01 Padrão segue o idioma | and | mockado (tela Compose com Robolectric, família em memória) | `codigo/apps/app-android/feature/family/src/test/kotlin/com/myfamilypal/feature/family/RfIdfPreferencesTest.kt` | Local (JVM, Gradle) | E3 | passou |
| C01 Padrão segue o idioma | ios | unidade (modelo + gateway em memória) | `codigo/apps/app-ios/Packages/Core/Tests/MFPNavigationTests/LanguageAndUnitsTests.swift` | Local (swift test, macOS) | E4 | passou |
| C01 Padrão segue o idioma | ios | mockado (tela com gateway em memória, ViewInspector) | `codigo/apps/app-ios/Packages/Features/Family/Tests/MFPFeatureFamilyTests/RfIdfMembro011Tests.swift` | Local (swift test, macOS) | E4 | passou |
| C02 Modo simples | id-fam | unitário (handlers + DynamoDB em memória) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/query-side/tests/adr-0070-preferencias.test.ts` | Local (Vitest) | E1 | passou |
| C02 Modo simples | web | unitário (lógica, Vitest) | `codigo/pacotes/web-navigation/tests/units.test.ts` | Local (Vitest) | E2 | passou |
| C02 Modo simples | web | mockado (tela com gateway em memória, jsdom) | `codigo/apps/web-app/modules/family/tests/rf-idf-preferencias.test.tsx` | Local (Vitest) | E2 | passou |
| C02 Modo simples | web | E2E caixa preta (Playwright, contra dev) | `codigo/e2e-web/journeys/01-identidade-e-familia/07-idioma-unidades-e-zona-de-perigo.spec.mjs` | dev | E5 | passou |
| C02 Modo simples | and | unidade (store de preferências e conversão) | `codigo/apps/app-android/core/navigation/src/test/kotlin/com/myfamilypal/core/navigation/LanguageAndUnitsTest.kt` | Local (JVM, Gradle) | E3 | passou |
| C02 Modo simples | and | mockado (tela Compose com Robolectric, família em memória) | `codigo/apps/app-android/feature/family/src/test/kotlin/com/myfamilypal/feature/family/RfIdfPreferencesTest.kt` | Local (JVM, Gradle) | E3 | passou |
| C02 Modo simples | ios | unidade (modelo + gateway em memória) | `codigo/apps/app-ios/Packages/Core/Tests/MFPNavigationTests/LanguageAndUnitsTests.swift` | Local (swift test, macOS) | E4 | passou |
| C02 Modo simples | ios | mockado (tela com gateway em memória, ViewInspector) | `codigo/apps/app-ios/Packages/Features/Family/Tests/MFPFeatureFamilyTests/RfIdfMembro011Tests.swift` | Local (swift test, macOS) | E4 | passou |
| C02 Modo simples | ios | screenshot (swift-snapshot-testing no simulador, captura `preferencias-unidades` do roteiro) | `codigo/apps/app-ios/Packages/Features/Family/Tests/MFPFeatureFamilyTests/FamilySnapshotTests.swift` | Local (xcodebuild, simulador iOS) | E4 | passou |
| C03 Modo granular | id-fam | unitário (handlers + DynamoDB em memória) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/adr-0082-idioma-e-unidades.test.ts` | Local (Vitest) | E1 | passou |
| C03 Modo granular | web | unitário (lógica, Vitest) | `codigo/pacotes/web-navigation/tests/units.test.ts` | Local (Vitest) | E2 | passou |
| C03 Modo granular | web | mockado (tela com gateway em memória, jsdom) | `codigo/apps/web-app/modules/family/tests/rf-idf-preferencias.test.tsx` | Local (Vitest) | E2 | passou |
| C03 Modo granular | web | E2E caixa preta (Playwright, contra dev) | `codigo/e2e-web/journeys/01-identidade-e-familia/07-idioma-unidades-e-zona-de-perigo.spec.mjs` | dev | E5 | passou |
| C03 Modo granular | and | unidade (store de preferências e conversão) | `codigo/apps/app-android/core/navigation/src/test/kotlin/com/myfamilypal/core/navigation/LanguageAndUnitsTest.kt` | Local (JVM, Gradle) | E3 | passou |
| C03 Modo granular | and | mockado (tela Compose com Robolectric, família em memória) | `codigo/apps/app-android/feature/family/src/test/kotlin/com/myfamilypal/feature/family/RfIdfPreferencesTest.kt` | Local (JVM, Gradle) | E3 | passou |
| C03 Modo granular | ios | unidade (modelo + gateway em memória) | `codigo/apps/app-ios/Packages/Core/Tests/MFPNavigationTests/LanguageAndUnitsTests.swift` | Local (swift test, macOS) | E4 | passou |
| C03 Modo granular | ios | mockado (tela com gateway em memória, ViewInspector) | `codigo/apps/app-ios/Packages/Features/Family/Tests/MFPFeatureFamilyTests/RfIdfMembro011Tests.swift` | Local (swift test, macOS) | E4 | passou |
| C03 Modo granular | ios | screenshot (swift-snapshot-testing no simulador, captura `preferencias-unidades-granular` do roteiro) | `codigo/apps/app-ios/Packages/Features/Family/Tests/MFPFeatureFamilyTests/FamilySnapshotTests.swift` | Local (xcodebuild, simulador iOS) | E4 | passou |
| C04 Mudar a unidade não muda o valor guardado | id-fam | — | N/A — a conversão é só na apresentação, nos apps (RN-IDF-MEMBRO-019); o serviço guarda só a escolha | — | — | — |
| C04 Mudar a unidade não muda o valor guardado | web | unitário (lógica, Vitest) | `codigo/pacotes/web-navigation/tests/units.test.ts` | Local (Vitest) | E2 | passou |
| C04 Mudar a unidade não muda o valor guardado | web | E2E caixa preta (Playwright, contra dev) | `codigo/e2e-web/journeys/01-identidade-e-familia/07-idioma-unidades-e-zona-de-perigo.spec.mjs` | dev | E5 | passou |
| C04 Mudar a unidade não muda o valor guardado | and | unidade (store de preferências e conversão) | `codigo/apps/app-android/core/navigation/src/test/kotlin/com/myfamilypal/core/navigation/LanguageAndUnitsTest.kt` | Local (JVM, Gradle) | E3 | passou |
| C04 Mudar a unidade não muda o valor guardado | ios | unidade (modelo + gateway em memória) | `codigo/apps/app-ios/Packages/Core/Tests/MFPNavigationTests/LanguageAndUnitsTests.swift` | Local (swift test, macOS) | E4 | passou |
| C05 Ida e volta sem perda | id-fam | — | N/A — a ida e volta é dos pacotes de unidades dos apps (ADR-0082 §3) | — | — | — |
| C05 Ida e volta sem perda | web | unitário (lógica, Vitest) | `codigo/pacotes/web-navigation/tests/units.test.ts` | Local (Vitest) | E2 | passou |
| C05 Ida e volta sem perda | and | unidade (store de preferências e conversão) | `codigo/apps/app-android/core/navigation/src/test/kotlin/com/myfamilypal/core/navigation/LanguageAndUnitsTest.kt` | Local (JVM, Gradle) | E3 | passou |
| C05 Ida e volta sem perda | ios | unidade (modelo + gateway em memória) | `codigo/apps/app-ios/Packages/Core/Tests/MFPNavigationTests/LanguageAndUnitsTests.swift` | Local (swift test, macOS) | E4 | passou |
| C06 Unidade vale para os dados de outros membros | id-fam | — | N/A — a unidade vale na apresentação de cada app; o serviço não converte valores | — | — | — |
| C06 Unidade vale para os dados de outros membros | web | unitário (lógica, Vitest) | `codigo/pacotes/web-navigation/tests/units.test.ts` | Local (Vitest) | E2 | passou |
| C06 Unidade vale para os dados de outros membros | and | unidade (store de preferências e conversão) | `codigo/apps/app-android/core/navigation/src/test/kotlin/com/myfamilypal/core/navigation/LanguageAndUnitsTest.kt` | Local (JVM, Gradle) | E3 | passou |
| C06 Unidade vale para os dados de outros membros | ios | unidade (modelo + gateway em memória) | `codigo/apps/app-ios/Packages/Core/Tests/MFPNavigationTests/LanguageAndUnitsTests.swift` | Local (swift test, macOS) | E4 | passou |
| C07 Assistente muda as unidades a pedido | id-fam | unitário (handlers + DynamoDB em memória) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/adr-0082-idioma-e-unidades.test.ts` | Local (Vitest) | E1 | passou |
| C07 Assistente muda as unidades a pedido | web | — | N/A — o pedido ao assistente passa pelo api-agente e pelo serviço; no web a tela só lê o resultado (C02) | — | — | — |
| C07 Assistente muda as unidades a pedido | and | — | N/A — o pedido ao assistente passa pelo api-agente e pelo serviço; no Android a tela só lê o resultado (C02) | — | — | — |
| C07 Assistente muda as unidades a pedido | ios | — | N/A — o pedido ao assistente passa pelo api-agente e pelo serviço; no iPhone a tela só lê o resultado (C02) | — | E4 | — |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-18 | 35aaf1313 | Local (Vitest, command-side 178 e query-side 97 testes) | passou | [PR 334](https://github.com/titsch-guilherme/my-family-pal/pull/334) |
| E2 | 2026-12-18 | `26da0dd4a` | Local (Vitest: web-app família, conta e shell; web-navigation) e capturas no Playwright (web) | passou | [PR 334](https://github.com/titsch-guilherme/my-family-pal/pull/334) |
| E3 | 2026-12-18 | `f166f3090` | Local (JVM, Gradle) no Mac: testDebugUnitTest e testMockDebugUnitTest de todos os módulos, com as capturas do Roborazzi | passou | [PR 354](https://github.com/titsch-guilherme/my-family-pal/pull/354); Android de Preferências e da zona de perigo; JVM do Android: 2148 testes passando |
| E4 | 2026-12-19 | `f7bfd8f85` | Local macOS: swift test, xcodebuild no simulador iPhone 18 Pro Max e Maestro | passou | PR titsch-guilherme/my-family-pal#355 depois de trazer a main com o PR 354; iPhone: Core 112, Família 228, Metas 92 e Conta 30 testes; capturas do 00 (47) e do 01 (120) refeitas e comparadas, todas as telas deste PR acima de 95%; interface `NavigationUITests` 8 de 8; jornadas do Maestro no iPhone contra dev: 00 (1 de 1, abrindo Personalizar navegação por Preferências) e 01 (4 de 4) |
| E5 | 2027-01-02 | `88c5fccad5` | dev, Chromium (Playwright), a partir da nuvem | 1 passou / 0 falhou / 0 pulou: jornada `07-idioma-unidades-e-zona-de-perigo` (duas contas de teste, três navegadores) | [PR @PR@](https://github.com/titsch-guilherme/my-family-pal/pull/@PR@) |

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
