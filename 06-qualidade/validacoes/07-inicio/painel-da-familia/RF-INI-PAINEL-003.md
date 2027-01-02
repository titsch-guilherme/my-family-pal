---
id: VAL-RF-INI-PAINEL-003
status: rascunho
deriva_de: [01-requisitos-funcionais/07-inicio/capacidades/painel-da-familia/historias-de-usuario]
afeta: [app-android, app-ios, web-app]
rf: RF-INI-PAINEL-003
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2027-01-02
---

# Validação — RF-INI-PAINEL-003 Widget Cardápio de hoje

Requisito: [RF-INI-PAINEL-003](../../../../01-requisitos-funcionais/07-inicio/capacidades/painel-da-familia/historias-de-usuario/README.md#rf-ini-painel-003--widget-cardápio-de-hoje) · capacidade `painel-da-familia` · matriz: [RF-INI-PAINEL-003](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-INI-PAINEL-003` | `a2afbadd9713c56d` | — |
| Cenário | `Próxima refeição em destaque` | `6bc19781538f2a6c` | — |
| Cenário | `Cardápio em rascunho` | `bad186b1ab79f565` | — |
| Cenário | `Semana sem cardápio` | `9a3b823647c6b678` | — |
| RN | `RN-INI-PAINEL-004` | `8e2484e5bf445fd1` | — |
| Contrato | `codigo/contratos/nutrition/queries/GetWeeklyMenu.v1.json` | `5f0b5fcb5c075860` | — |
| Tela | `inicio/InicioPainel` | `8e4e20738f0c5071` | — |
| Componente | `Avatar` | `6401c9f0d21fa338` | — |
| Componente | `Badge` | `ee6d5a9ea892e214` | — |
| Componente | `Banner` | `ccded58ba9b878c6` | — |
| Componente | `Button` | `14619664fcc3d575` | — |
| Componente | `Card` | `45548f5420e11dbb` | — |
| Componente | `Composer` | `87b07821f778a31d` | — |
| Componente | `EnergySummaryCompact` | `b9fbf30b430c0ebe` | — |
| Componente | `IconButton` | `9f61e15a74322502` | — |
| Componente | `NavigationRail` | `6018bfc482d1154d` | — |
| Componente | `SegmentedControl` | `7abe6fd2d73d2460` | — |
| Componente | `SetupGuide` | `90d8ae17502a4a3c` | — |
| Componente | `TabBar` | `09a5d97222cbf08e` | — |
| Componente | `TopBar` | `b587f4f3dccd38b7` | — |
| Componente | `Widget` | `322dbe14ab5ce256` | — |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-INI-PAINEL-003` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Próxima refeição em destaque | and, ios, web |  |  |  |  |  |
| C01 Próxima refeição em destaque | web | unitário (Vitest) | `codigo/apps/web-app/modules/home/tests/painel-dominio.test.ts` | Local (Vitest) | E1 | passou |
| C01 Próxima refeição em destaque | web | mockado (Testing Library, gateway simulado) | `codigo/apps/web-app/modules/home/tests/painel-tela.test.tsx` | Local (Vitest) | E1 | passou |
| C01 Próxima refeição em destaque | web | E2E caixa preta (Playwright, contra dev) | `codigo/e2e-web/journeys/07-inicio/02-painel-da-familia.spec.mjs` | dev | E2 | passou |
| C01 Próxima refeição em destaque | and | E2E caixa preta (Maestro, contra dev) | `codigo/e2e-mobile/flows/07-inicio/01-inicio-do-adulto.yaml` | dev | E18 | passou |
| C01 Próxima refeição em destaque | and | unitário | `codigo/apps/app-android/feature/home/src/test/kotlin/com/myfamilypal/feature/home/PanelRulesTest.kt` | Local (JVM, Gradle) | E11 | passou |
| C01 Próxima refeição em destaque | and | mockado (Robolectric Compose + ViewModel, adaptadores simulados) | `codigo/apps/app-android/feature/home/src/test/kotlin/com/myfamilypal/feature/home/HomePanelTest.kt` | Local (JVM, Gradle) | E11 | passou |
| C01 Próxima refeição em destaque | ios | E2E caixa preta (Maestro, contra dev) | `codigo/e2e-mobile/flows/07-inicio/01-inicio-do-adulto.yaml` | dev | E20 | passou |
| C01 Próxima refeição em destaque | ios | unitário | `codigo/apps/app-ios/Packages/Core/Tests/MFPNavigationTests/AppRouterTests.swift` | Local (swift test, macOS) | E19 | passou |
| C01 Próxima refeição em destaque | ios | unitário | `codigo/apps/app-ios/Packages/Features/Home/Tests/MFPFeatureHomeTests/PanelRulesTests.swift` | Local (swift test, macOS) | E13 | passou |
| C01 Próxima refeição em destaque | ios | mockado (ViewInspector + modelo, adaptadores simulados) | `codigo/apps/app-ios/Packages/Features/Home/Tests/MFPFeatureHomeTests/HomePanelTests.swift` | Local (swift test, macOS) | E13 | passou |
| C02 Cardápio em rascunho | and, ios, web |  |  |  |  |  |
| C02 Cardápio em rascunho | web | unitário (Vitest) | `codigo/apps/web-app/modules/home/tests/painel-dominio.test.ts` | Local (Vitest) | E1 | passou |
| C02 Cardápio em rascunho | web | mockado (Testing Library, gateway simulado) | `codigo/apps/web-app/modules/home/tests/painel-tela.test.tsx` | Local (Vitest) | E1 | passou |
| C02 Cardápio em rascunho | and | unitário | `codigo/apps/app-android/feature/home/src/test/kotlin/com/myfamilypal/feature/home/PanelRulesTest.kt` | Local (JVM, Gradle) | E11 | passou |
| C02 Cardápio em rascunho | ios | unitário | `codigo/apps/app-ios/Packages/Features/Home/Tests/MFPFeatureHomeTests/PanelRulesTests.swift` | Local (swift test, macOS) | E13 | passou |
| C03 Semana sem cardápio | and, ios, web |  |  |  |  |  |
| C03 Semana sem cardápio | web | unitário (Vitest) | `codigo/apps/web-app/modules/home/tests/painel-dominio.test.ts` | Local (Vitest) | E1 | passou |
| C03 Semana sem cardápio | web | mockado (Testing Library, gateway simulado) | `codigo/apps/web-app/modules/home/tests/painel-tela.test.tsx` | Local (Vitest) | E1 | passou |
| C03 Semana sem cardápio | web | E2E caixa preta (Playwright, contra dev) | `codigo/e2e-web/journeys/07-inicio/01-inicio-do-adulto.spec.mjs` | dev | E2 | passou |
| C03 Semana sem cardápio | and | E2E caixa preta (Maestro, contra dev) | `codigo/e2e-mobile/flows/07-inicio/01-inicio-do-adulto.yaml` | dev | E18 | passou |
| C03 Semana sem cardápio | and | unitário | `codigo/apps/app-android/feature/home/src/test/kotlin/com/myfamilypal/feature/home/PanelRulesTest.kt` | Local (JVM, Gradle) | E11 | passou |
| C03 Semana sem cardápio | ios | E2E caixa preta (Maestro, contra dev) | `codigo/e2e-mobile/flows/07-inicio/01-inicio-do-adulto.yaml` | dev | E20 | passou |
| C03 Semana sem cardápio | ios | unitário | `codigo/apps/app-ios/Packages/Features/Home/Tests/MFPFeatureHomeTests/PanelRulesTests.swift` | Local (swift test, macOS) | E13 | passou |
| C04 Tocar abre o cardápio de hoje | web | mockado (Testing Library, gateway simulado) | `codigo/apps/web-app/modules/home/tests/painel-tela.test.tsx` | Local (Vitest) | E14 | passou |
| C04 Tocar abre o cardápio de hoje | web | E2E caixa preta (Playwright, contra dev) | `codigo/e2e-web/journeys/07-inicio/02-painel-da-familia.spec.mjs` | dev | E16 | passou |
| C04 Tocar abre o cardápio de hoje | and | mockado (Robolectric Compose + ViewModel, adaptadores simulados) | `codigo/apps/app-android/feature/home/src/test/kotlin/com/myfamilypal/feature/home/HomePanelTest.kt` | Local (JVM, Gradle) | E17 | passou |
| C04 Tocar abre o cardápio de hoje | ios | mockado (app inteiro no simulador, adaptadores em memória) | `codigo/apps/app-ios/MyFamilyPalMockTests/OwnProfileFromHomeTests.swift` | Local (simulador do iPhone) | E19 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-23 | `04e9ebdfb` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#468; anexos em `06-qualidade/auditorias-de-desenvolvimento/07-inicio/_local/` |
| E2 | 2026-12-24 | `61a15bdfd` | dev | passou | PR titsch-guilherme/my-family-pal#484; jornada web 07/01 e 07/02 no app publicado (`457d83783`, com o deploy de `12901306e` em curso) |
| E3 | 2026-12-26 | `b732d8ad98` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#804; anexos em `06-qualidade/auditorias-de-desenvolvimento/07-inicio/_local/` |
| E4 | 2026-12-26 | `b56d052c32` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#804; anexos em `06-qualidade/auditorias-de-desenvolvimento/07-inicio/_local/` |
| E5 | 2026-12-26 | `7ef7356644` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#804; anexos em `06-qualidade/auditorias-de-desenvolvimento/07-inicio/_local/` |
| E6 | 2026-12-26 | `5c018f1c17` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#804; anexos em `06-qualidade/auditorias-de-desenvolvimento/07-inicio/_local/` |
| E7 | 2026-12-26 | `5bc2f83b2c` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#804; anexos em `06-qualidade/auditorias-de-desenvolvimento/07-inicio/_local/` |
| E8 | 2026-12-26 | `ed7001fd25` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#804; anexos em `06-qualidade/auditorias-de-desenvolvimento/07-inicio/_local/` |
| E9 | 2026-12-26 | `cf8bde52d9` | dev | passou | PR titsch-guilherme/my-family-pal#804; jornada 07/01 do Android no emulador `MFP_E2E`, com o app de dev do PR |
| E10 | 2026-12-26 | `215938f155` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#804; anexos em `06-qualidade/auditorias-de-desenvolvimento/07-inicio/_local/` |
| E11 | 2026-12-26 | `783ffa472f` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#804; anexos em `06-qualidade/auditorias-de-desenvolvimento/07-inicio/_local/` |
| E12 | 2026-12-27 | `951ce7b6a5` | Local (swift test, macOS) | passou | branch `claude/project-thread-b7bvto`, PR a abrir; Home 141 e Core 172 testes; anexos em `06-qualidade/auditorias-de-desenvolvimento/07-inicio/_local/` |
| E13 | 2026-12-28 | `f9fece1223` | Local (swift test, macOS) | passou | PR titsch-guilherme/my-family-pal#993; Home 153 e Core 193 (em `4cb0b614da`, sem mudança no Core desde então) testes; anexos em `06-qualidade/auditorias-de-desenvolvimento/07-inicio/_local/` |
| E14 | 2027-01-02 | `4819793aba` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#1273; anexos em `06-qualidade/auditorias-de-desenvolvimento/07-inicio/_local/` |
| E15 | 2027-01-02 | `1f7fbe2048` | dev | passou | PR titsch-guilherme/my-family-pal#1273; jornadas web 07/01 a 07/03 às 02:16 UTC, antes do merge: módulo do Início servido da branch, e o resto do site e os serviços de dev publicados. Na primeira tentativa, às 02:13 UTC, a 07/02 parou no preparo (o aceite do convite deu erro uma vez; causa não provada, ver o log de 2027-01-02) |
| E16 | 2027-01-02 | `af3734075b` | dev | passou | PR titsch-guilherme/my-family-pal#1273; jornadas web 07/01 a 07/03 no site publicado, às 03:04 UTC, depois do deploy |
| E17 | 2027-01-02 | `e6dcb376fd` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#1278; anexos em `06-qualidade/auditorias-de-desenvolvimento/07-inicio/_local/` |
| E18 | 2027-01-02 | `e6dcb376fd` | dev | passou | PR titsch-guilherme/my-family-pal#1278; jornada 07/01 do Android no emulador, com o app de dev desse commit |
| E19 | 2027-01-02 | `2bfa022f1b` | Local (simulador do iPhone) | passou | [PR 1283](https://github.com/titsch-guilherme/my-family-pal/pull/1283): suíte do app `MyFamilyPalMockTests` 44 e `Core` 224, sem falha; o teste do widget falha sem a mudança |
| E20 | 2027-01-02 | `2bfa022f1b` | dev (Maestro, simulador do iPhone) | passou | [PR 1283](https://github.com/titsch-guilherme/my-family-pal/pull/1283); jornada 07/01 do iPhone, passou na primeira tentativa |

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

No web, só as regras têm teste unitário, com a leitura das consultas; a tela do painel vem no PR seguinte, e as linhas dela (mockado, captura e E2E) ficam sem prova.
