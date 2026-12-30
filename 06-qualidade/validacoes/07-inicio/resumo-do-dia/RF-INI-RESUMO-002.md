---
id: VAL-RF-INI-RESUMO-002
status: rascunho
deriva_de: [01-requisitos-funcionais/07-inicio/capacidades/resumo-do-dia/historias-de-usuario]
afeta: []
rf: RF-INI-RESUMO-002
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-28
---

# Validação — RF-INI-RESUMO-002 Pilha de avisos que pedem ação

Requisito: [RF-INI-RESUMO-002](../../../../01-requisitos-funcionais/07-inicio/capacidades/resumo-do-dia/historias-de-usuario/README.md#rf-ini-resumo-002--pilha-de-avisos-que-pedem-ação) · capacidade `resumo-do-dia` · matriz: [RF-INI-RESUMO-002](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-INI-RESUMO-002` | `d73145e89fcc6d88` | — |
| Cenário | `Cardápio da semana em rascunho` | `b51d5c7d658453c7` | — |
| Cenário | `Pilha com mais de um aviso` | `ec90975864481432` | — |
| Cenário | `Dispensar mostra o próximo` | `875d4f18e484acf3` | — |
| Cenário | `Resolver mostra o próximo` | `2a923e2b1bc32676` | — |
| Cenário | `Aviso dispensado não volta enquanto o item for o mesmo (decidido em 2026-12-10, INI-P-07)` | `af972c19959496ba` | — |
| Cenário | `Nada pendente` | `0a08ff9446cb2a32` | — |
| RN | `RN-INI-RESUMO-002` | `c5d26302a745d934` | — |
| RN | `RN-INI-RESUMO-009` | `6473a19073948800` | — |
| RN | `RN-INI-RESUMO-010` | `822c7fe43ff2ed99` | — |
| Contrato | `codigo/contratos/family/queries/GetMyPreferences.v1.json` | `8326bd9ee85b4bd2` | — |
| Contrato | `codigo/contratos/nutrition/queries/GetWeeklyMenu.v1.json` | `f039e7e49cbbd721` | — |
| Contrato | `codigo/contratos/family/queries/ListPendingInvites.v1.json` | `f70e0f035a50ea9a` | — |
| Contrato | `codigo/contratos/family/commands/UpdateMyPreferences.v1.json` | `90f17324bd02ff5d` | — |
| Tela | `inicio/Inicio` | `86b205edbcf5097f` | — |
| Componente | `Avatar` | `6401c9f0d21fa338` | — |
| Componente | `Badge` | `ee6d5a9ea892e214` | — |
| Componente | `Banner` | `ccded58ba9b878c6` | — |
| Componente | `Button` | `14619664fcc3d575` | — |
| Componente | `Card` | `b02205848c0fef54` | — |
| Componente | `Composer` | `87b07821f778a31d` | — |
| Componente | `IconButton` | `9f61e15a74322502` | — |
| Componente | `ListItem` | `e28783b7588ad6d2` | — |
| Componente | `NavigationRail` | `4feab1921408b8f9` | — |
| Componente | `Snackbar` | `40edabe787a2d1cc` | — |
| Componente | `TabBar` | `09a5d97222cbf08e` | — |
| Componente | `TopBar` | `b587f4f3dccd38b7` | — |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-INI-RESUMO-002` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Cardápio da semana em rascunho | web | unitário (Vitest) | `codigo/apps/web-app/modules/home/tests/inicio-dominio.test.ts` | Local (Vitest) | E4 | passou |
| C01 Cardápio da semana em rascunho | web | mockado (Testing Library, gateway simulado) | `codigo/apps/web-app/modules/home/tests/inicio-tela.test.tsx` | Local (Vitest) | E4 | passou |
| C01 Cardápio da semana em rascunho | web | E2E caixa preta (Playwright, contra dev) | `codigo/e2e-web/journeys/07-inicio/02-painel-da-familia.spec.mjs` | dev | E5 | passou |
| C01 Cardápio da semana em rascunho | and | E2E caixa preta (Maestro, contra dev) | `codigo/e2e-mobile/flows/07-inicio/01-inicio-do-adulto.yaml` | dev | E16 | passou |
| C01 Cardápio da semana em rascunho | and | unitário | `codigo/apps/app-android/feature/home/src/test/kotlin/com/myfamilypal/feature/home/HomeRulesTest.kt` | Local (JVM, Gradle) | E14 | passou |
| C01 Cardápio da semana em rascunho | and | mockado (Robolectric Compose + ViewModel, adaptadores simulados) | `codigo/apps/app-android/feature/home/src/test/kotlin/com/myfamilypal/feature/home/HomeScreenTest.kt` | Local (JVM, Gradle) | E15 | passou |
| C01 Cardápio da semana em rascunho | ios | unitário | `codigo/apps/app-ios/Packages/Features/Home/Tests/MFPFeatureHomeTests/HomeRulesTests.swift` | Local (swift test, macOS) | E18 | passou |
| C01 Cardápio da semana em rascunho | ios | mockado (ViewInspector + modelo, adaptadores simulados) | `codigo/apps/app-ios/Packages/Features/Home/Tests/MFPFeatureHomeTests/HomeScreenTests.swift` | Local (swift test, macOS) | E18 | passou |
| C02 Pilha com mais de um aviso | web | unitário (Vitest) | `codigo/apps/web-app/modules/home/tests/inicio-dominio.test.ts` | Local (Vitest) | E4 | passou |
| C02 Pilha com mais de um aviso | web | mockado (Testing Library, gateway simulado) | `codigo/apps/web-app/modules/home/tests/inicio-tela.test.tsx` | Local (Vitest) | E4 | passou |
| C02 Pilha com mais de um aviso | and | mockado (Robolectric Compose + ViewModel, adaptadores simulados) | `codigo/apps/app-android/feature/home/src/test/kotlin/com/myfamilypal/feature/home/HomeScreenTest.kt` | Local (JVM, Gradle) | E15 | passou |
| C02 Pilha com mais de um aviso | ios | mockado (ViewInspector + modelo, adaptadores simulados) | `codigo/apps/app-ios/Packages/Features/Home/Tests/MFPFeatureHomeTests/HomeScreenTests.swift` | Local (swift test, macOS) | E18 | passou |
| C03 Dispensar mostra o próximo | web | unitário (Vitest) | `codigo/apps/web-app/modules/home/tests/inicio-dominio.test.ts` | Local (Vitest) | E4 | passou |
| C03 Dispensar mostra o próximo | web | mockado (Testing Library, gateway simulado) | `codigo/apps/web-app/modules/home/tests/inicio-tela.test.tsx` | Local (Vitest) | E4 | passou |
| C03 Dispensar mostra o próximo | and | mockado (Robolectric Compose + ViewModel, adaptadores simulados) | `codigo/apps/app-android/feature/home/src/test/kotlin/com/myfamilypal/feature/home/HomeScreenTest.kt` | Local (JVM, Gradle) | E15 | passou |
| C03 Dispensar mostra o próximo | ios | mockado (ViewInspector + modelo, adaptadores simulados) | `codigo/apps/app-ios/Packages/Features/Home/Tests/MFPFeatureHomeTests/HomeModelTests.swift` | Local (swift test, macOS) | E18 | passou |
| C03 Dispensar mostra o próximo | ios | mockado (ViewInspector + modelo, adaptadores simulados) | `codigo/apps/app-ios/Packages/Features/Home/Tests/MFPFeatureHomeTests/HomeScreenTests.swift` | Local (swift test, macOS) | E18 | passou |
| C04 Resolver mostra o próximo | web | unitário (Vitest) | `codigo/apps/web-app/modules/home/tests/inicio-dominio.test.ts` | Local (Vitest) | E4 | passou |
| C04 Resolver mostra o próximo | web | unitário (Vitest) | `codigo/apps/web-app/modules/home/tests/painel-leitura.test.ts` | Local (Vitest) | E4 | passou |
| C04 Resolver mostra o próximo | web | mockado (Testing Library, gateway simulado) | `codigo/apps/web-app/modules/home/tests/inicio-tela.test.tsx` | Local (Vitest) | E4 | passou |
| C04 Resolver mostra o próximo | and | mockado (Robolectric Compose + ViewModel, adaptadores simulados) | `codigo/apps/app-android/feature/home/src/test/kotlin/com/myfamilypal/feature/home/HomeScreenTest.kt` | Local (JVM, Gradle) | E15 | passou |
| C04 Resolver mostra o próximo | ios | mockado (ViewInspector + modelo, adaptadores simulados) | `codigo/apps/app-ios/Packages/Features/Home/Tests/MFPFeatureHomeTests/HomeScreenTests.swift` | Local (swift test, macOS) | E18 | passou |
| C05 Aviso dispensado não volta enquanto o item for o mesmo (decidido em 2026-12-10, INI-P-07) | web | unitário (Vitest) | `codigo/apps/web-app/modules/home/tests/inicio-dominio.test.ts` | Local (Vitest) | E4 | passou |
| C05 Aviso dispensado não volta enquanto o item for o mesmo (decidido em 2026-12-10, INI-P-07) | web | mockado (Testing Library, gateway simulado) | `codigo/apps/web-app/modules/home/tests/inicio-tela.test.tsx` | Local (Vitest) | E4 | passou |
| C05 Aviso dispensado não volta enquanto o item for o mesmo (decidido em 2026-12-10, INI-P-07) | and | unitário | `codigo/apps/app-android/core/navigation/src/test/kotlin/com/myfamilypal/core/navigation/HomeShortcutsTest.kt` | Local (JVM, Gradle) | E14 | passou |
| C05 Aviso dispensado não volta enquanto o item for o mesmo (decidido em 2026-12-10, INI-P-07) | and | mockado (Robolectric Compose + ViewModel, adaptadores simulados) | `codigo/apps/app-android/feature/home/src/test/kotlin/com/myfamilypal/feature/home/HomeScreenTest.kt` | Local (JVM, Gradle) | E15 | passou |
| C05 Aviso dispensado não volta enquanto o item for o mesmo (decidido em 2026-12-10, INI-P-07) | ios | mockado (ViewInspector + modelo, adaptadores simulados) | `codigo/apps/app-ios/Packages/Features/Home/Tests/MFPFeatureHomeTests/HomeScreenTests.swift` | Local (swift test, macOS) | E18 | passou |
| C06 Nada pendente | web | unitário (Vitest) | `codigo/apps/web-app/modules/home/tests/inicio-dominio.test.ts` | Local (Vitest) | E4 | passou |
| C06 Nada pendente | web | mockado (Testing Library, gateway simulado) | `codigo/apps/web-app/modules/home/tests/inicio-tela.test.tsx` | Local (Vitest) | E4 | passou |
| C06 Nada pendente | web | mockado (Testing Library, gateway simulado) | `codigo/apps/web-app/modules/home/tests/painel-tela.test.tsx` | Local (Vitest) | E4 | passou |
| C06 Nada pendente | web | E2E caixa preta (Playwright, contra dev) | `codigo/e2e-web/journeys/07-inicio/02-painel-da-familia.spec.mjs` | dev | E5 | passou |
| C06 Nada pendente | and | E2E caixa preta (Maestro, contra dev) | `codigo/e2e-mobile/flows/07-inicio/01-inicio-do-adulto.yaml` | dev | E16 | passou |
| C06 Nada pendente | and | mockado (Robolectric Compose + ViewModel, adaptadores simulados) | `codigo/apps/app-android/feature/home/src/test/kotlin/com/myfamilypal/feature/home/HomeScreenTest.kt` | Local (JVM, Gradle) | E15 | passou |
| C06 Nada pendente | ios | mockado (ViewInspector + modelo, adaptadores simulados) | `codigo/apps/app-ios/Packages/Features/Home/Tests/MFPFeatureHomeTests/HomeScreenTests.swift` | Local (swift test, macOS) | E18 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-14 | `5eb217e1d` | Local (swift test, macOS) | passou | PR titsch-guilherme/my-family-pal#213; anexos em `06-qualidade/auditorias-de-desenvolvimento/07-inicio/_local/` |
| E2 | 2026-12-14 | `448c6ca8` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#213; anexos em `06-qualidade/auditorias-de-desenvolvimento/07-inicio/_local/` |
| E3 | 2026-12-14 | `5eb217e1d` | Local (JVM, Gradle; swift test, macOS) | passou | PR titsch-guilherme/my-family-pal#213; camada mockado nativa; anexos em `06-qualidade/auditorias-de-desenvolvimento/07-inicio/_local/` |
| E4 | 2026-12-23 | `04e9ebdfb` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#468; anexos em `06-qualidade/auditorias-de-desenvolvimento/07-inicio/_local/` |
| E5 | 2026-12-24 | `61a15bdfd` | dev | passou | PR titsch-guilherme/my-family-pal#484; jornada web 07/02 no app publicado (`457d83783`, com o deploy de `12901306e` em curso) |
| E6 | 2026-12-26 | `b732d8ad98` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#804; anexos em `06-qualidade/auditorias-de-desenvolvimento/07-inicio/_local/` |
| E7 | 2026-12-26 | `b56d052c32` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#804; anexos em `06-qualidade/auditorias-de-desenvolvimento/07-inicio/_local/` |
| E8 | 2026-12-26 | `7ef7356644` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#804; anexos em `06-qualidade/auditorias-de-desenvolvimento/07-inicio/_local/` |
| E9 | 2026-12-26 | `5c018f1c17` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#804; anexos em `06-qualidade/auditorias-de-desenvolvimento/07-inicio/_local/` |
| E10 | 2026-12-26 | `5bc2f83b2c` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#804; anexos em `06-qualidade/auditorias-de-desenvolvimento/07-inicio/_local/` |
| E11 | 2026-12-26 | `ed7001fd25` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#804; anexos em `06-qualidade/auditorias-de-desenvolvimento/07-inicio/_local/` |
| E12 | 2026-12-26 | `cf8bde52d9` | dev | passou | PR titsch-guilherme/my-family-pal#804; jornada 07/01 do Android no emulador `MFP_E2E`, com o app de dev do PR |
| E13 | 2026-12-26 | `215938f155` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#804; anexos em `06-qualidade/auditorias-de-desenvolvimento/07-inicio/_local/` |
| E14 | 2026-12-26 | `783ffa472f` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#804; anexos em `06-qualidade/auditorias-de-desenvolvimento/07-inicio/_local/` |
| E15 | 2026-12-28 | `67fb33c7e8` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#958; C04 com o convite reenviado e a volta ao Início; anexos em `06-qualidade/auditorias-de-desenvolvimento/07-inicio/_local/` |
| E16 | 2026-12-28 | `dce7678243` | dev | passou | PR titsch-guilherme/my-family-pal#958; jornada 07/01 do Android no emulador do MacBook Air, com o app de dev do PR |
| E17 | 2026-12-27 | `951ce7b6a5` | Local (swift test, macOS) | passou | branch `claude/project-thread-b7bvto`, PR a abrir; Home 141 e Core 172 testes; anexos em `06-qualidade/auditorias-de-desenvolvimento/07-inicio/_local/` |
| E18 | 2026-12-28 | `f9fece1223` | Local (swift test, macOS) | passou | PR titsch-guilherme/my-family-pal#993; Home 153 e Core 193 (em `4cb0b614da`, sem mudança no Core desde então) testes; anexos em `06-qualidade/auditorias-de-desenvolvimento/07-inicio/_local/` |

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

- 2026-12-28 (PR 958, `DEC-2431`): C02, C03 e C04 saíram do E2E e são provados pelos testes com mock.
- **C04 no iPhone está provado só em parte.** O teste vai até "Ver convite" abrir o membro. A volta ao Início com o próximo aviso não é testada nem funciona hoje: o app não lê de novo ao voltar (`DIV-2053`, aberta). O "passou" da linha do iPhone na tabela 1 vale só para essa primeira parte, até a `DIV-2053` ser corrigida com o teste do cenário inteiro.
