---
id: VAL-RF-INI-PASSOS-002
status: rascunho
deriva_de: [01-requisitos-funcionais/07-inicio/capacidades/primeiros-passos/historias-de-usuario]
afeta: []
rf: RF-INI-PASSOS-002
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-23
---

# Validação — RF-INI-PASSOS-002 Passo feito some da lista

Requisito: [RF-INI-PASSOS-002](../../../../01-requisitos-funcionais/07-inicio/capacidades/primeiros-passos/historias-de-usuario/README.md#rf-ini-passos-002--passo-feito-some-da-lista-decidido-em-2026-12-10-ini-p-01) · capacidade `primeiros-passos` · matriz: [RF-INI-PASSOS-002](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-INI-PASSOS-002` | `3d7ed0c9878a78fe` | — |
| Cenário | `Passo concluído` | `42afdd63251b43c9` | — |
| Cenário | `Treino cadastrado` | `b6ae333e151d5704` | — |
| Cenário | `Todos os passos concluídos` | `fa910f836bb6425f` | — |
| RN | `RN-INI-PASSOS-002` | `741153c5e4261406` | — |
| Contrato | `codigo/contratos/agent/queries/ListConversations.v1.json` | `824af32d7973bf2e` | — |
| Contrato | `codigo/contratos/family/queries/ListFamilyMembers.v1.json` | `0f942220e7b67379` | — |
| Contrato | `codigo/contratos/health/queries/ListWorkouts.v1.json` | `e97b21aa77eaa0f8` | — |
| Contrato | `codigo/contratos/nutrition/queries/SearchRecipes.v1.json` | `c9e454dd76189e61` | — |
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

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-INI-PASSOS-002` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Passo concluído | web | unitário | `codigo/apps/web-app/modules/home/tests/inicio-dominio.test.ts` | Local (Vitest) | E2 | passou |
| C01 Passo concluído | web | mockado (Testing Library, adaptadores simulados) | `codigo/apps/web-app/modules/home/tests/inicio-tela.test.tsx` | Local (Vitest) | E4 | passou |
| C01 Passo concluído | web | E2E (Playwright caixa preta, contra dev) | `codigo/e2e-web/journeys/07-inicio/01-inicio-do-adulto.spec.mjs` | dev | E5 | passou |
| C01 Passo concluído | and | mockado (Robolectric Compose + ViewModel, adaptadores simulados) | `codigo/apps/app-android/feature/home/src/test/kotlin/com/myfamilypal/feature/home/HomeScreenTest.kt` | Local (JVM, Gradle) | E3 | passou |
| C01 Passo concluído | ios | unitário | `codigo/apps/app-ios/Packages/Features/Home/Tests/MFPFeatureHomeTests/HomeRulesTests.swift` | Local (swift test, macOS) | E1 | passou |
| C01 Passo concluído | ios | mockado (ViewInspector + modelo, adaptadores simulados) | `codigo/apps/app-ios/Packages/Features/Home/Tests/MFPFeatureHomeTests/HomeScreenTests.swift` | Local (swift test, macOS) | E3 | passou |
| C02 Treino cadastrado | web | unitário | `codigo/apps/web-app/modules/home/tests/inicio-dominio.test.ts` | Local (Vitest) | E2 | passou |
| C02 Treino cadastrado | web | mockado (Testing Library, adaptadores simulados) | `codigo/apps/web-app/modules/home/tests/inicio-tela.test.tsx` | Local (Vitest) | E4 | passou |
| C02 Treino cadastrado | web | E2E (Playwright caixa preta, contra dev) | `codigo/e2e-web/journeys/07-inicio/01-inicio-do-adulto.spec.mjs` | dev | E5 | passou |
| C02 Treino cadastrado | and | mockado | `codigo/apps/app-android/feature/home/src/test/kotlin/com/myfamilypal/feature/home/HomeScreenTest.kt` | Local (JVM, Gradle) | E1 | passou |
| C02 Treino cadastrado | ios | mockado | `codigo/apps/app-ios/Packages/Features/Home/Tests/MFPFeatureHomeTests/HomeScreenTests.swift` | Local (swift test, macOS) | E1 | passou |
| C03 Todos os passos concluídos | web | unitário | `codigo/apps/web-app/modules/home/tests/inicio-dominio.test.ts` | Local (Vitest) | E2 | passou |
| C03 Todos os passos concluídos | web | mockado (Testing Library, adaptadores simulados) | `codigo/apps/web-app/modules/home/tests/inicio-tela.test.tsx` | Local (Vitest) | E4 | passou |
| C03 Todos os passos concluídos | and | mockado (Robolectric Compose + ViewModel, adaptadores simulados) | `codigo/apps/app-android/feature/home/src/test/kotlin/com/myfamilypal/feature/home/HomeScreenTest.kt` | Local (JVM, Gradle) | E3 | passou |
| C03 Todos os passos concluídos | ios | mockado | `codigo/apps/app-ios/Packages/Features/Home/Tests/MFPFeatureHomeTests/HomeScreenTests.swift` | Local (swift test, macOS) | E1 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-14 | `5eb217e1d` | Local (swift test, macOS) | passou | PR titsch-guilherme/my-family-pal#213; anexos em `06-qualidade/auditorias-de-desenvolvimento/07-inicio/_local/` |
| E2 | 2026-12-14 | `448c6ca8` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#213; anexos em `06-qualidade/auditorias-de-desenvolvimento/07-inicio/_local/` |
| E3 | 2026-12-14 | `5eb217e1d` | Local (JVM, Gradle; swift test, macOS) | passou | PR titsch-guilherme/my-family-pal#213; camada mockado nativa; anexos em `06-qualidade/auditorias-de-desenvolvimento/07-inicio/_local/` |
| E4 | 2026-12-23 | `39bee1135` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#413; Correção da DIV-210 (volta ao Início na mesma visita); a jornada E2E 07/01 no app publicado entra como execução própria depois do deploy |
| E5 | 2026-12-23 | `f2a9cf407` | dev | passou | PR titsch-guilherme/my-family-pal#422; jornada web 07/01 no app publicado com o PR 413 (`ddab9d0eb`) |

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
