---
id: VAL-RF-IDF-MEMBRO-011
status: rascunho
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia/capacidades/cadastro-de-membros/historias-de-usuario]
afeta: [servico-identidade-familia, web-app]
rf: RF-IDF-MEMBRO-011
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2027-01-02
---

# Validação — RF-IDF-MEMBRO-011 Idioma do app escolhido pelo usuário

Requisito: [RF-IDF-MEMBRO-011](../../../../01-requisitos-funcionais/01-identidade-e-familia/capacidades/cadastro-de-membros/historias-de-usuario/README.md#rf-idf-membro-011--idioma-do-app-escolhido-pelo-usuário) · capacidade `cadastro-de-membros` · matriz: [RF-IDF-MEMBRO-011](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-IDF-MEMBRO-011` | `a7aee0c97de9ef4e` | — |
| Cenário | `Padrão é o idioma do sistema` | `5c31e499bcf68f89` | — |
| Cenário | `Escolher o idioma no Android e no web` | `3d832b4545ecd543` | — |
| Cenário | `Escolher o idioma no iPhone` | `912aa0f2baed2576` | — |
| Cenário | `Escolha vale nos outros aparelhos que não têm escolha própria` | `9276ca6ebb0f0fac` | — |
| Cenário | `Voltar ao idioma do sistema` | `e437db25d22eaf34` | — |
| Cenário | `Assistente responde no idioma escolhido` | `91d4c3f72f4e1d5f` | — |
| Cenário | `Dependente com conta vinculada escolhe o próprio idioma` | `2a8bb309aeb916d5` | — |
| Cenário | `Assistente muda o idioma a pedido` | `9192889151183525` | — |
| RN | `RN-IDF-MEMBRO-015` | `2db7758faccaba07` | — |
| RN | `RN-IDF-MEMBRO-016` | `497c86e35228a8f0` | — |
| Contrato | `codigo/contratos/family/queries/GetMyPreferences.v1.json` | `9ec3e07a675f8509` | — |
| Contrato | `codigo/contratos/family/commands/UpdateMyPreferences.v1.json` | `0064ea24c3086f5b` | — |
| Tela | `identidade-e-familia/InicioDependente` | `6a35252022f46420` | — |
| Tela | `identidade-e-familia/PerfilAdulto` | `b56b3a4305d54ac9` | — |
| Tela | `identidade-e-familia/Preferencias` | `13acab7c0159a51c` | — |
| Componente | `ActionDock` | `d67f7589857e9fd0` | — |
| Componente | `Avatar` | `6401c9f0d21fa338` | — |
| Componente | `Badge` | `ee6d5a9ea892e214` | — |
| Componente | `Banner` | `ccded58ba9b878c6` | — |
| Componente | `Button` | `14619664fcc3d575` | — |
| Componente | `Card` | `45548f5420e11dbb` | — |
| Componente | `Checkbox` | `ea5728feccf3b51b` | — |
| Componente | `EmptyState` | `e81b481a75b072a7` | — |
| Componente | `Field` | `d52ff7b13a7cc200` | — |
| Componente | `IconButton` | `9f61e15a74322502` | — |
| Componente | `ListItem` | `e28783b7588ad6d2` | — |
| Componente | `NavigationRail` | `6018bfc482d1154d` | — |
| Componente | `SegmentedControl` | `7abe6fd2d73d2460` | — |
| Componente | `Sheet` | `3bc0c698c67722db` | — |
| Componente | `Snackbar` | `40edabe787a2d1cc` | — |
| Componente | `TabBar` | `09a5d97222cbf08e` | — |
| Componente | `TopBar` | `b587f4f3dccd38b7` | — |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-IDF-MEMBRO-011` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Padrão é o idioma do sistema | id-fam | — | N/A — o padrão é aplicado no cliente (idioma do aparelho ou do navegador); o serviço só guarda `null` | — | — | — |
| C01 Padrão é o idioma do sistema | web | unitário (lógica, Vitest) | `codigo/apps/web-app/shell/tests/rf-idf-membro-011.test.tsx` | Local (Vitest) | E2 | passou |
| C01 Padrão é o idioma do sistema | and | unidade (store de preferências e conversão) | `codigo/apps/app-android/core/navigation/src/test/kotlin/com/myfamilypal/core/navigation/LanguageAndUnitsTest.kt` | Local (JVM, Gradle) | E3 | passou |
| C01 Padrão é o idioma do sistema | ios | unidade (modelo + gateway em memória) | `codigo/apps/app-ios/Packages/Core/Tests/MFPNavigationTests/LanguageAndUnitsTests.swift` | Local (swift test, macOS) | E4 | passou |
| C02 Escolher o idioma no Android e no web | id-fam | unitário (handlers + DynamoDB em memória) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/adr-0082-idioma-e-unidades.test.ts` | Local (Vitest) | E1 | passou |
| C02 Escolher o idioma no Android e no web | web | unitário (lógica, Vitest) | `codigo/pacotes/web-navigation/tests/units.test.ts` | Local (Vitest) | E2 | passou |
| C02 Escolher o idioma no Android e no web | web | mockado (tela com gateway em memória, jsdom) | `codigo/apps/web-app/modules/family/tests/rf-idf-preferencias.test.tsx` | Local (Vitest) | E2 | passou |
| C02 Escolher o idioma no Android e no web | web | E2E caixa preta (Playwright, contra dev) | `codigo/e2e-web/journeys/01-identidade-e-familia/07-idioma-unidades-e-zona-de-perigo.spec.mjs` | dev | E5 | passou |
| C02 Escolher o idioma no Android e no web | and | unidade (store de preferências e conversão) | `codigo/apps/app-android/core/navigation/src/test/kotlin/com/myfamilypal/core/navigation/LanguageAndUnitsTest.kt` | Local (JVM, Gradle) | E3 | passou |
| C02 Escolher o idioma no Android e no web | and | mockado (tela Compose com Robolectric, família em memória) | `codigo/apps/app-android/feature/family/src/test/kotlin/com/myfamilypal/feature/family/RfIdfPreferencesTest.kt` | Local (JVM, Gradle) | E3 | passou |
| C02 Escolher o idioma no Android e no web | ios | — | N/A — no iPhone o idioma é escolhido nos Ajustes do sistema (C03, RN-IDF-MEMBRO-016) | — | E4 | — |
| C03 Escolher o idioma no iPhone | id-fam | — | N/A — no iPhone a troca é nos Ajustes do sistema, sem o serviço (RN-IDF-MEMBRO-016) | — | — | — |
| C03 Escolher o idioma no iPhone | web | — | N/A — no iPhone a troca é nos Ajustes do sistema; o web não tem esse caminho (RN-IDF-MEMBRO-016) | — | — | — |
| C03 Escolher o idioma no iPhone | and | — | N/A — no iPhone a troca é nos Ajustes do sistema; o Android escolhe na tela Preferências (RN-IDF-MEMBRO-016) | — | — | — |
| C03 Escolher o idioma no iPhone | ios | unidade (modelo + gateway em memória) | `codigo/apps/app-ios/Packages/Core/Tests/MFPNavigationTests/LanguageAndUnitsTests.swift` | Local (swift test, macOS) | E4 | passou |
| C03 Escolher o idioma no iPhone | ios | mockado (tela com gateway em memória, ViewInspector) | `codigo/apps/app-ios/Packages/Features/Family/Tests/MFPFeatureFamilyTests/RfIdfMembro011Tests.swift` | Local (swift test, macOS) | E4 | passou |
| C03 Escolher o idioma no iPhone | ios | screenshot (swift-snapshot-testing no simulador, captura `preferencias` do roteiro) | `codigo/apps/app-ios/Packages/Features/Family/Tests/MFPFeatureFamilyTests/FamilySnapshotTests.swift` | Local (xcodebuild, simulador iOS) | E4 | passou |
| C04 Escolha vale nos outros aparelhos que não têm escolha própria | id-fam | unitário (handlers + DynamoDB em memória) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/query-side/tests/adr-0070-preferencias.test.ts` | Local (Vitest) | E1 | passou |
| C04 Escolha vale nos outros aparelhos que não têm escolha própria | web | unitário (lógica, Vitest) | `codigo/apps/web-app/shell/tests/rf-idf-membro-011.test.tsx` | Local (Vitest) | E2 | passou |
| C04 Escolha vale nos outros aparelhos que não têm escolha própria | web | unitário (lógica, Vitest) | `codigo/pacotes/web-navigation/tests/units.test.ts` | Local (Vitest) | E2 | passou |
| C04 Escolha vale nos outros aparelhos que não têm escolha própria | web | E2E caixa preta (Playwright, contra dev) | `codigo/e2e-web/journeys/01-identidade-e-familia/07-idioma-unidades-e-zona-de-perigo.spec.mjs` | dev | E5 | passou |
| C04 Escolha vale nos outros aparelhos que não têm escolha própria | and | unidade (store de preferências e conversão) | `codigo/apps/app-android/core/navigation/src/test/kotlin/com/myfamilypal/core/navigation/LanguageAndUnitsTest.kt` | Local (JVM, Gradle) | E3 | passou |
| C04 Escolha vale nos outros aparelhos que não têm escolha própria | ios | — | N/A — no iPhone vale sempre o idioma do sistema (RN-IDF-MEMBRO-016); o app só envia à conta o idioma em uso (C03) | — | E4 | — |
| C05 Voltar ao idioma do sistema | id-fam | unitário (handlers + DynamoDB em memória) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/adr-0082-idioma-e-unidades.test.ts` | Local (Vitest) | E1 | passou |
| C05 Voltar ao idioma do sistema | web | unitário (lógica, Vitest) | `codigo/pacotes/web-navigation/tests/units.test.ts` | Local (Vitest) | E2 | passou |
| C05 Voltar ao idioma do sistema | web | mockado (tela com gateway em memória, jsdom) | `codigo/apps/web-app/modules/family/tests/rf-idf-preferencias.test.tsx` | Local (Vitest) | E2 | passou |
| C05 Voltar ao idioma do sistema | and | unidade (store de preferências e conversão) | `codigo/apps/app-android/core/navigation/src/test/kotlin/com/myfamilypal/core/navigation/LanguageAndUnitsTest.kt` | Local (JVM, Gradle) | E3 | passou |
| C05 Voltar ao idioma do sistema | and | mockado (tela Compose com Robolectric, família em memória) | `codigo/apps/app-android/feature/family/src/test/kotlin/com/myfamilypal/feature/family/RfIdfPreferencesTest.kt` | Local (JVM, Gradle) | E3 | passou |
| C05 Voltar ao idioma do sistema | ios | — | N/A — no iPhone o app já segue o idioma do sistema; não há escolha própria para desfazer (RN-IDF-MEMBRO-016) | — | E4 | — |
| C06 Assistente responde no idioma escolhido | id-fam | — | N/A — responder no idioma é do api-agente (camada `agente`) | — | — | — |
| C06 Assistente responde no idioma escolhido | web | — | N/A — responder no idioma é do api-agente (camada `agente`) | — | — | — |
| C06 Assistente responde no idioma escolhido | and | — | N/A — responder no idioma é do api-agente (camada `agente`) | — | — | — |
| C06 Assistente responde no idioma escolhido | ios | — | N/A — responder no idioma é do api-agente (camada `agente`) | — | E4 | — |
| C07 Dependente com conta vinculada escolhe o próprio idioma | id-fam | unitário (handlers + DynamoDB em memória) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/adr-0082-idioma-e-unidades.test.ts` | Local (Vitest) | E1 | passou |
| C07 Dependente com conta vinculada escolhe o próprio idioma | web | unitário (lógica, Vitest) | `codigo/pacotes/web-navigation/tests/units.test.ts` | Local (Vitest) | E2 | passou |
| C07 Dependente com conta vinculada escolhe o próprio idioma | web | mockado (tela com gateway em memória, jsdom) | `codigo/apps/web-app/modules/family/tests/rf-idf-preferencias.test.tsx` | Local (Vitest) | E2 | passou |
| C07 Dependente com conta vinculada escolhe o próprio idioma | web | E2E caixa preta (Playwright, contra dev) | `codigo/e2e-web/journeys/01-identidade-e-familia/07-idioma-unidades-e-zona-de-perigo.spec.mjs` | dev | E5 | passou |
| C07 Dependente com conta vinculada escolhe o próprio idioma | and | mockado (tela Compose com Robolectric, família em memória) | `codigo/apps/app-android/feature/family/src/test/kotlin/com/myfamilypal/feature/family/RfIdfPreferencesTest.kt` | Local (JVM, Gradle) | E3 | passou |
| C07 Dependente com conta vinculada escolhe o próprio idioma | and | unidade (store de preferências e conversão) | `codigo/apps/app-android/core/navigation/src/test/kotlin/com/myfamilypal/core/navigation/LanguageAndUnitsTest.kt` | Local (JVM, Gradle) | E3 | passou |
| C07 Dependente com conta vinculada escolhe o próprio idioma | ios | unidade (modelo + gateway em memória) | `codigo/apps/app-ios/Packages/Features/Family/Tests/MFPFeatureFamilyTests/RfIdfMembro011Tests.swift` | Local (swift test, macOS) | E4 | passou |
| C07 Dependente com conta vinculada escolhe o próprio idioma | ios | mockado (tela com gateway em memória, ViewInspector) | `codigo/apps/app-ios/Packages/Features/Family/Tests/MFPFeatureFamilyTests/RfIdfMembro011Tests.swift` | Local (swift test, macOS) | E4 | passou |
| C07 Dependente com conta vinculada escolhe o próprio idioma | ios | screenshot (swift-snapshot-testing no simulador, captura `preferencias-dependente` do roteiro) | `codigo/apps/app-ios/Packages/Features/Family/Tests/MFPFeatureFamilyTests/FamilySnapshotTests.swift` | Local (xcodebuild, simulador iOS) | E4 | passou |
| C08 Assistente muda o idioma a pedido | id-fam | unitário (handlers + DynamoDB em memória) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/adr-0082-idioma-e-unidades.test.ts` | Local (Vitest) | E1 | passou |
| C08 Assistente muda o idioma a pedido | web | — | N/A — o pedido ao assistente passa pelo api-agente e pelo serviço; no web a tela só lê o resultado (C04) | — | — | — |
| C08 Assistente muda o idioma a pedido | and | — | N/A — o pedido ao assistente passa pelo api-agente e pelo serviço; no Android a tela só lê o resultado (C04) | — | — | — |
| C08 Assistente muda o idioma a pedido | ios | — | N/A — o pedido ao assistente passa pelo api-agente e pelo serviço; no iPhone o idioma é o do sistema | — | E4 | — |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-18 | 35aaf1313 | Local (Vitest, command-side 178 e query-side 97 testes) | passou | [PR 334](https://github.com/titsch-guilherme/my-family-pal/pull/334) |
| E2 | 2026-12-18 | `26da0dd4a` | Local (Vitest: web-app família, conta e shell; web-navigation) e capturas no Playwright (web) | passou | [PR 334](https://github.com/titsch-guilherme/my-family-pal/pull/334) |
| E3 | 2026-12-18 | `f166f3090` | Local (JVM, Gradle) no Mac: testDebugUnitTest e testMockDebugUnitTest de todos os módulos, com as capturas do Roborazzi | passou | [PR 354](https://github.com/titsch-guilherme/my-family-pal/pull/354); Android de Preferências e da zona de perigo; JVM do Android: 2148 testes passando |
| E4 | 2026-12-19 | `f7bfd8f85` | Local macOS: swift test, xcodebuild no simulador iPhone 18 Pro Max e Maestro | passou | PR titsch-guilherme/my-family-pal#355 depois de trazer a main com o PR 354; iPhone: Core 112, Família 228, Metas 92 e Conta 30 testes; capturas do 00 (47) e do 01 (120) refeitas e comparadas, todas as telas deste PR acima de 95%; interface `NavigationUITests` 8 de 8; jornadas do Maestro no iPhone contra dev: 00 (1 de 1, abrindo Personalizar navegação por Preferências) e 01 (4 de 4) |
| E5 | 2027-01-02 | `88c5fccad5` | dev, Chromium (Playwright), a partir da nuvem | 1 passou / 0 falhou / 0 pulou: jornada `07-idioma-unidades-e-zona-de-perigo` (duas contas de teste, três navegadores) | [PR 1266](https://github.com/titsch-guilherme/my-family-pal/pull/1266) |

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
