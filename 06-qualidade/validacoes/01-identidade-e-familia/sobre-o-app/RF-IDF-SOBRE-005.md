---
id: VAL-RF-IDF-SOBRE-005
status: rascunho
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia/capacidades/sobre-o-app/historias-de-usuario]
afeta: []
rf: RF-IDF-SOBRE-005
status_teste: automatizado   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-25
---

# Validação — RF-IDF-SOBRE-005 Atribuições de dados e conteúdo

Requisito: [RF-IDF-SOBRE-005](../../../../01-requisitos-funcionais/01-identidade-e-familia/capacidades/sobre-o-app/historias-de-usuario/README.md#rf-idf-sobre-005--atribuições-de-dados-e-conteúdo) · capacidade `sobre-o-app` · matriz: [RF-IDF-SOBRE-005](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-IDF-SOBRE-005` | `b26ed0e657e6c05a` | E7 |
| Cenário | `Seção de dados acima das bibliotecas` | `a7c0057b53140229` | E2 |
| Cenário | `Open Food Facts` | `29b5e5ef0fd04ffb` | E2 |
| Cenário | `USDA FoodData Central` | `c8d6cc7b711419e9` | E2 |
| Cenário | `Links externos` | `de8af591fcbbc539` | E2 |
| Cenário | `Nova fonte de dados` | `918a5c98826c1820` | E2 |
| Cenário | `Baixar a cópia aberta` | `fb2fcba204cef94a` | E7 |
| Cenário | `A cópia aberta acompanha o catálogo` | `7c218b37780f3961` | E7 |
| RN | `RN-IDF-SOBRE-006` | `2ccc00dc9bb75e4c` | E2 |
| RN | `RN-IDF-SOBRE-008` | `6b02687032a6f7a8` | E2 |
| RN | `RN-IDF-SOBRE-009` | `e5aea0f0d05f2d89` | E7 |
| Tela | `identidade-e-familia/SobreApp` | `1c9df14fa7976ba0` | E7 |
| Componente | `Accordion` | `ceea928c8d42482f` | E2 |
| Componente | `Button` | `14619664fcc3d575` | E2 |
| Componente | `Card` | `45548f5420e11dbb` | E7 |
| Componente | `IconButton` | `9f61e15a74322502` | E2 |
| Componente | `ListItem` | `e28783b7588ad6d2` | E2 |
| Componente | `NavigationRail` | `6018bfc482d1154d` | E7 |
| Componente | `Snackbar` | `4043294fb5739ed8` | E7 |
| Componente | `TopBar` | `b587f4f3dccd38b7` | E2 |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-IDF-SOBRE-005` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Seção de dados acima das bibliotecas | ali | N/A | N/A — o cenário é da tela dos apps; o serviço só entrega o arquivo da cópia aberta (C07) | — | — | — |
| C01 Seção de dados acima das bibliotecas | and | mockado (Robolectric Compose + ViewModel) | `codigo/apps/app-android/feature/family/src/test/kotlin/com/myfamilypal/feature/family/AboutTest.kt` | Local (JVM, Gradle) | E6 | passou |
| C01 Seção de dados acima das bibliotecas | ios | unitário (modelo + gateway em memória) | `codigo/apps/app-ios/Packages/Features/Family/Tests/MFPFeatureFamilyTests/AboutTests.swift` | Local (swift test, macOS) | E7 | passou |
| C01 Seção de dados acima das bibliotecas | web | mockado (Testing Library + jsdom) | `codigo/apps/web-app/modules/family/tests/rf-idf-sobre.test.tsx` | Local (Vitest) | E6 | passou |
| C02 Open Food Facts | ali | N/A | N/A — o cenário é da tela dos apps; o serviço só entrega o arquivo da cópia aberta (C07) | — | — | — |
| C02 Open Food Facts | and | mockado (Robolectric Compose + ViewModel) | `codigo/apps/app-android/feature/family/src/test/kotlin/com/myfamilypal/feature/family/AboutTest.kt` | Local (JVM, Gradle) | E6 | passou |
| C02 Open Food Facts | ios | unitário (modelo + gateway em memória) | `codigo/apps/app-ios/Packages/Features/Family/Tests/MFPFeatureFamilyTests/AboutTests.swift` | Local (swift test, macOS) | E7 | passou |
| C02 Open Food Facts | web | mockado (Testing Library + jsdom) | `codigo/apps/web-app/modules/family/tests/rf-idf-sobre.test.tsx` | Local (Vitest) | E6 | passou |
| C03 USDA FoodData Central | ali | N/A | N/A — o cenário é da tela dos apps; o serviço só entrega o arquivo da cópia aberta (C07) | — | — | — |
| C03 USDA FoodData Central | and | mockado (Robolectric Compose + ViewModel) | `codigo/apps/app-android/feature/family/src/test/kotlin/com/myfamilypal/feature/family/AboutTest.kt` | Local (JVM, Gradle) | E6 | passou |
| C03 USDA FoodData Central | ios | unitário (modelo + gateway em memória) | `codigo/apps/app-ios/Packages/Features/Family/Tests/MFPFeatureFamilyTests/AboutTests.swift` | Local (swift test, macOS) | E7 | passou |
| C03 USDA FoodData Central | web | mockado (Testing Library + jsdom) | `codigo/apps/web-app/modules/family/tests/rf-idf-sobre.test.tsx` | Local (Vitest) | E6 | passou |
| C04 Links externos | ali | N/A | N/A — o cenário é da tela dos apps; o serviço só entrega o arquivo da cópia aberta (C07) | — | — | — |
| C04 Links externos | and | mockado (Robolectric Compose + ViewModel) | `codigo/apps/app-android/feature/family/src/test/kotlin/com/myfamilypal/feature/family/AboutTest.kt` | Local (JVM, Gradle) | E6 | passou |
| C04 Links externos | ios | unitário (modelo + gateway em memória) | `codigo/apps/app-ios/Packages/Features/Family/Tests/MFPFeatureFamilyTests/AboutTests.swift` | Local (swift test, macOS) | E7 | passou |
| C04 Links externos | ios | mockado (ViewInspector, telas SwiftUI com adaptadores em memória) | `codigo/apps/app-ios/Packages/Features/Family/Tests/MFPFeatureFamilyTests/AboutScreenTests.swift` | Local (swift test, macOS) | E7 | passou |
| C04 Links externos | web | mockado (Testing Library + jsdom) | `codigo/apps/web-app/modules/family/tests/rf-idf-sobre.test.tsx` | Local (Vitest) | E6 | passou |
| C05 Nova fonte de dados | ali | N/A | N/A — o cenário é da tela dos apps; o serviço só entrega o arquivo da cópia aberta (C07) | — | — | — |
| C05 Nova fonte de dados | and | unitário (JUnit na JVM, sem Robolectric) | `codigo/apps/app-android/feature/family/src/test/kotlin/com/myfamilypal/feature/family/AboutRulesTest.kt` | Local (JVM, Gradle) | E6 | passou |
| C05 Nova fonte de dados | ios | unitário (Swift Testing, regra) | `codigo/apps/app-ios/Packages/Features/Family/Tests/MFPFeatureFamilyTests/AboutTests.swift` | Local (swift test, macOS) | E7 | passou |
| C05 Nova fonte de dados | web | unitário (Vitest, sem tela) | `codigo/apps/web-app/modules/family/tests/rf-idf-sobre-rules.test.ts` | Local (Vitest) | E6 | passou |
| C06 Baixar a cópia aberta | ali | N/A | N/A — o cenário é da tela dos apps; o serviço só entrega o arquivo da cópia aberta (C07) | — | — | — |
| C06 Baixar a cópia aberta | and | mockado (Robolectric Compose + ViewModel) | `codigo/apps/app-android/feature/family/src/test/kotlin/com/myfamilypal/feature/family/AboutTest.kt` | Local (JVM, Gradle) | E6 | passou |
| C06 Baixar a cópia aberta | ios | mockado (ViewInspector, telas SwiftUI com adaptadores em memória) | `codigo/apps/app-ios/Packages/Features/Family/Tests/MFPFeatureFamilyTests/AboutScreenTests.swift` | Local (swift test, macOS) | E7 | passou |
| C06 Baixar a cópia aberta | web | mockado (Testing Library + jsdom) | `codigo/apps/web-app/modules/family/tests/rf-idf-sobre.test.tsx` | Local (Vitest) | E6 | passou |
| C07 A cópia aberta acompanha o catálogo | ali | unitário (Vitest, regra da carga) | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-idf-sobre-005.test.ts` | Local (Vitest) | E6 | passou |
| C07 A cópia aberta acompanha o catálogo | ali | mockado (Fastify com S3 em memória) | `codigo/servicos/servicos-cqrs/servico-alimentacao/query-side/tests/rf-idf-sobre-005.test.ts` | Local (Vitest) | E6 | passou |
| C07 A cópia aberta acompanha o catálogo | and | N/A | N/A — a regra é da carga do servico-alimentacao, sem tela nos apps | — | — | — |
| C07 A cópia aberta acompanha o catálogo | ios | N/A | N/A — a regra é da carga do servico-alimentacao, sem tela nos apps | — | — | — |
| C07 A cópia aberta acompanha o catálogo | web | N/A | N/A — a regra é da carga do servico-alimentacao, sem tela nos apps | — | — | — |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-13 | `c2f4cfd6` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#94; anexos em `06-qualidade/auditorias-de-desenvolvimento/01-identidade-e-familia/_local/` |
| E2 | 2026-12-13 | `36021d2a` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#94; anexos em `06-qualidade/auditorias-de-desenvolvimento/01-identidade-e-familia/_local/` |
| E3 | 2026-12-13 | `755b6091` | Local macOS (JVM Gradle, swift test, Vitest) | passou | PR titsch-guilherme/my-family-pal#94; protótipo SobreApp reaprovado na rodada 2026-12-13-r18; anexos em `06-qualidade/auditorias-de-desenvolvimento/01-identidade-e-familia/_local/` |
| E4 | 2026-12-14 | `b0c67580` | Local macOS (JVM Gradle, swift test, Vitest) | passou | PR titsch-guilherme/my-family-pal#94; camadas dos casos de teste (DEC-263): unitários novos em web, Android e iOS e mockados de tela do iOS com ViewInspector (DEC-291); anexos em `06-qualidade/auditorias-de-desenvolvimento/01-identidade-e-familia/_local/` |
| E5 | 2026-12-17 | `6d8a8ccd9` | Local macOS: Vitest | passou | PR titsch-guilherme/my-family-pal#256; web: família 158, conta 19 e shell 80 testes; NavigationRail da r15 |
| E6 | 2026-12-25 | `e10a96711` | Local (JVM, Gradle; Vitest) | passou | PR da cópia aberta (substitui o titsch-guilherme/my-family-pal#721): Android, web e servico-alimentacao |
| E7 | 2026-12-25 | `6dbcc1250` | Local macOS (swift test, snapshots) | passou | PR da cópia aberta (substitui o titsch-guilherme/my-family-pal#721): iPhone, com as suítes `family`, `core`, `account` e `snapshots` |

## 3. RNF verificados junto

| RNF | Como foi verificado | Execução | Resultado |
|---|---|---|---|

## 4. Revalidações

Uma linha por rodada, escrita pelo `validacao.py revalidar` (`V1` = validação inicial).

| Rodada | Data | Artefatos alterados | Critérios reexecutados | Sem impacto (motivo) | Execução |
|---|---|---|---|---|---|
| V1 | 2026-12-13 | validação inicial | C01, C02, C03, C04, C05 | — | E2 |
| V2 | 2026-12-13 | Tela `identidade-e-familia/SobreApp` e9acc76e→65fa328c; Componente `TabBar` retirado | C01, C02, C03, C04, C05 | — | E3 |
| V3 | 2026-12-17 | só web: Componente `NavigationRail` 4feab192→6018bfc4 | C01, C02, C03, C04, C05 | — | E5 |
| V4 | 2026-12-25 | só ali, and, web: RF `RF-IDF-SOBRE-005` e3d2c688→b26ed0e6; Cenário `Baixar a cópia aberta` novo; Cenário `A cópia aberta acompanha o catálogo` novo; RN `RN-IDF-SOBRE-009` novo; Tela `identidade-e-familia/SobreApp` 65fa328c→1c9df14f; Componente `Card` b0220584→45548f54; Componente `NavigationRail` falta em and, ios; Componente `Snackbar` 40edabe7→4043294f | C01, C02, C03, C04, C05, C06, C07 | — | E6 |
| V5 | 2026-12-25 | só ios: RF `RF-IDF-SOBRE-005` falta em ios; Cenário `Baixar a cópia aberta` falta em ios; Cenário `A cópia aberta acompanha o catálogo` falta em ios; RN `RN-IDF-SOBRE-009` falta em ios; Tela `identidade-e-familia/SobreApp` falta em ios; Componente `Card` falta em ios; Componente `NavigationRail` falta em ios; Componente `Snackbar` falta em ios | C01, C02, C03, C04, C05, C06, C07 | — | E7 |

## 5. Critérios retirados

Cenários removidos da história. A linha sai da tabela 1 e fica aqui com a última prova.

| Critério retirado | Retirado em | Rodada | Última execução | Resultado |
|---|---|---|---|---|

## 6. Desvios e observações

Nenhum.
