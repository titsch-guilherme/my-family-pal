---
id: VAL-RF-SAU-PROGRESSO-009
status: rascunho
deriva_de: [01-requisitos-funcionais/03-saude-e-exercicios/capacidades/progresso/historias-de-usuario]
afeta: []
rf: RF-SAU-PROGRESSO-009
status_teste: automatizado   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-30
---

# Validação — RF-SAU-PROGRESSO-009 Peso e medidas na unidade do usuário

Requisito: [RF-SAU-PROGRESSO-009](../../../../01-requisitos-funcionais/03-saude-e-exercicios/capacidades/progresso/historias-de-usuario/README.md#rf-sau-progresso-009--peso-e-medidas-na-unidade-do-usuário) · capacidade `progresso` · matriz: [RF-SAU-PROGRESSO-009](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-SAU-PROGRESSO-009` | `9c0c34cb9de5a4ed` | E6 |
| Cenário | `Objetivo de peso em libras` | `dc437b21ca0c33fd` | E6 |
| Cenário | `Registrar peso em libras` | `a28f423291b6e582` | E6 |
| Cenário | `Medidas em polegadas` | `1daa7f579c916640` | E6 |
| Cenário | `Gordura, dobras e desempenho não mudam` | `67a93a615ef6b6f9` | E6 |
| Cenário | `Criar objetivo em libras` | `1383379bbce98451` | E6 |
| RN | `RN-SAU-PROGRESSO-012` | `47d67adceedf8108` | E6 |
| Tela | `saude-e-exercicios/AvaliacaoCorporal` | `4de3104e8222ea8f` | E6 |
| Tela | `saude-e-exercicios/Objetivos` | `20b03e47f0d6a97d` | E6 |
| Tela | `saude-e-exercicios/Progresso` | `9c383552f704c384` | E6 |
| Componente | `ActionDock` | `d67f7589857e9fd0` | E6 |
| Componente | `Avatar` | `6401c9f0d21fa338` | E6 |
| Componente | `Badge` | `ee6d5a9ea892e214` | E6 |
| Componente | `Banner` | `ccded58ba9b878c6` | E6 |
| Componente | `Button` | `14619664fcc3d575` | E6 |
| Componente | `Card` | `45548f5420e11dbb` | E6 |
| Componente | `Checkbox` | `ea5728feccf3b51b` | E6 |
| Componente | `Chip` | `7b4bc821aeb40fc0` | E6 |
| Componente | `EmptyState` | `e81b481a75b072a7` | E6 |
| Componente | `Field` | `d52ff7b13a7cc200` | E6 |
| Componente | `IconButton` | `9f61e15a74322502` | E6 |
| Componente | `ListItem` | `e28783b7588ad6d2` | E6 |
| Componente | `NavigationRail` | `6018bfc482d1154d` | E6 |
| Componente | `ProgressBar` | `0eee6fe36a1ffd6d` | E6 |
| Componente | `ProgressChart` | `ef28c8f9dbbe13b6` | E6 |
| Componente | `SegmentedControl` | `7abe6fd2d73d2460` | E6 |
| Componente | `SessionBar` | `ec1771b240ca363b` | E6 |
| Componente | `Sheet` | `3bc0c698c67722db` | E6 |
| Componente | `Snackbar` | `4043294fb5739ed8` | E6 |
| Componente | `StatGroup` | `cc5cce7564c42049` | E6 |
| Componente | `TabBar` | `09a5d97222cbf08e` | E6 |
| Componente | `TopBar` | `b587f4f3dccd38b7` | E6 |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-SAU-PROGRESSO-009` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Objetivo de peso em libras | and | unidade | `codigo/apps/app-android/feature/goals/src/test/kotlin/com/myfamilypal/feature/goals/RfSauProgresso009ScreenTest.kt` | Local (JVM, Gradle) | E7 | passou |
| C01 Objetivo de peso em libras | ios | unidade | `codigo/apps/app-ios/Packages/Features/Goals/Tests/MFPFeatureGoalsTests/RfSauProgresso009Tests.swift` | Local (swift test, macOS) | E8 | passou |
| C01 Objetivo de peso em libras | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/goals/tests/rf-sau-progresso-009.test.tsx` | Local (Vitest) | E6 | passou |
| C02 Registrar peso em libras | and | unidade | `codigo/apps/app-android/feature/goals/src/test/kotlin/com/myfamilypal/feature/goals/RfSauProgresso009ScreenTest.kt` | Local (JVM, Gradle) | E7 | passou |
| C02 Registrar peso em libras | ios | unidade | `codigo/apps/app-ios/Packages/Features/Goals/Tests/MFPFeatureGoalsTests/RfSauProgresso009Tests.swift` | Local (swift test, macOS) | E8 | passou |
| C02 Registrar peso em libras | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/goals/tests/rf-sau-progresso-009.test.tsx` | Local (Vitest) | E6 | passou |
| C03 Medidas em polegadas | and | unidade | `codigo/apps/app-android/feature/goals/src/test/kotlin/com/myfamilypal/feature/goals/RfSauProgresso009ScreenTest.kt` | Local (JVM, Gradle) | E7 | passou |
| C03 Medidas em polegadas | ios | unidade | `codigo/apps/app-ios/Packages/Features/Goals/Tests/MFPFeatureGoalsTests/RfSauProgresso009Tests.swift` | Local (swift test, macOS) | E8 | passou |
| C03 Medidas em polegadas | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/goals/tests/rf-sau-progresso-009.test.tsx` | Local (Vitest) | E6 | passou |
| C04 Gordura, dobras e desempenho não mudam | and | unidade | `codigo/apps/app-android/feature/goals/src/test/kotlin/com/myfamilypal/feature/goals/RfSauProgresso009Test.kt` | Local (JVM, Gradle) | E7 | passou |
| C04 Gordura, dobras e desempenho não mudam | ios | unidade | `codigo/apps/app-ios/Packages/Features/Goals/Tests/MFPFeatureGoalsTests/RfSauProgresso009Tests.swift` | Local (swift test, macOS) | E8 | passou |
| C04 Gordura, dobras e desempenho não mudam | web | unitário | `codigo/apps/web-app/modules/goals/tests/rf-sau-progresso-009.test.tsx` | Local (Vitest) | E6 | passou |
| C05 Criar objetivo em libras | and | unidade | `codigo/apps/app-android/feature/goals/src/test/kotlin/com/myfamilypal/feature/goals/RfSauProgresso009ScreenTest.kt` | Local (JVM, Gradle) | E7 | passou |
| C05 Criar objetivo em libras | ios | unidade | `codigo/apps/app-ios/Packages/Features/Goals/Tests/MFPFeatureGoalsTests/RfSauProgresso009Tests.swift` | Local (swift test, macOS) | E8 | passou |
| C05 Criar objetivo em libras | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/goals/tests/rf-sau-progresso-009.test.tsx` | Local (Vitest) | E6 | passou |
| C01 Objetivo de peso em libras | and | mockado (Compose + gateway em memória) | `codigo/apps/app-android/feature/goals/src/test/kotlin/com/myfamilypal/feature/goals/RfSauProgresso009ScreenTest.kt` | Local (JVM, Gradle) | E7 | passou |
| C02 Registrar peso em libras | and | mockado (Compose + gateway em memória) | `codigo/apps/app-android/feature/goals/src/test/kotlin/com/myfamilypal/feature/goals/RfSauProgresso009ScreenTest.kt` | Local (JVM, Gradle) | E7 | passou |
| C03 Medidas em polegadas | and | mockado (Compose + gateway em memória) | `codigo/apps/app-android/feature/goals/src/test/kotlin/com/myfamilypal/feature/goals/RfSauProgresso009ScreenTest.kt` | Local (JVM, Gradle) | E7 | passou |
| C05 Criar objetivo em libras | and | mockado (Compose + gateway em memória) | `codigo/apps/app-android/feature/goals/src/test/kotlin/com/myfamilypal/feature/goals/RfSauProgresso009ScreenTest.kt` | Local (JVM, Gradle) | E7 | passou |
| C01 Objetivo de peso em libras | web | unidade | `codigo/apps/web-app/modules/goals/tests/rf-sau-progresso-009-unidades.test.ts` | Local (Vitest) | E6 | passou |
| C02 Registrar peso em libras | web | unidade | `codigo/apps/web-app/modules/goals/tests/rf-sau-progresso-009-unidades.test.ts` | Local (Vitest) | E6 | passou |
| C03 Medidas em polegadas | web | unidade | `codigo/apps/web-app/modules/goals/tests/rf-sau-progresso-009-unidades.test.ts` | Local (Vitest) | E6 | passou |
| C04 Gordura, dobras e desempenho não mudam | web | unidade | `codigo/apps/web-app/modules/goals/tests/rf-sau-progresso-009-unidades.test.ts` | Local (Vitest) | E6 | passou |
| C05 Criar objetivo em libras | web | unidade | `codigo/apps/web-app/modules/goals/tests/rf-sau-progresso-009-unidades.test.ts` | Local (Vitest) | E6 | passou |
| C01 Objetivo de peso em libras | ios | mockado (modelos + serviço em memória) | `codigo/apps/app-ios/Packages/Features/Goals/Tests/MFPFeatureGoalsTests/RfSauProgresso009Tests.swift` | Local (swift test, macOS) | E8 | passou |
| C02 Registrar peso em libras | ios | mockado (modelos + serviço em memória) | `codigo/apps/app-ios/Packages/Features/Goals/Tests/MFPFeatureGoalsTests/RfSauProgresso009Tests.swift` | Local (swift test, macOS) | E8 | passou |
| C03 Medidas em polegadas | ios | mockado (modelos + serviço em memória) | `codigo/apps/app-ios/Packages/Features/Goals/Tests/MFPFeatureGoalsTests/RfSauProgresso009Tests.swift` | Local (swift test, macOS) | E8 | passou |
| C05 Criar objetivo em libras | ios | mockado (modelos + serviço em memória) | `codigo/apps/app-ios/Packages/Features/Goals/Tests/MFPFeatureGoalsTests/RfSauProgresso009Tests.swift` | Local (swift test, macOS) | E8 | passou |
| C02 Registrar peso em libras | and | E2E caixa preta (Maestro, contra dev) | `codigo/e2e-mobile/flows/03-saude-e-exercicios/62-peso-em-libras.yaml` | dev (emulador Android) | E9 | passou |
| C02 Registrar peso em libras | ios | E2E caixa preta (Maestro, contra dev) | `codigo/e2e-mobile/flows/03-saude-e-exercicios/62-peso-em-libras.yaml` | dev (simulador de iPhone) | E10 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-19 | `5cd996321` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#375 |
| E2 | 2026-12-19 | `39aa33f38` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#375 |
| E3 | 2026-12-25 | `51a8c5bc` | Local (Vitest e capturas do web, nuvem) | passou | PR titsch-guilherme/my-family-pal#750; peso e medida digitados antes de a unidade chegar (DIV-2001): goals 126, ui-web 135, teclado 16 |
| E4 | 2026-12-27 | `d3c131ad28` | dev (Maestro, simulador de iPhone) | passou | [PR 987](https://github.com/titsch-guilherme/my-family-pal/pull/987): jornada 03/62; app Dev do lote `83621a4a` (DEC-2435), com o código de Saúde da `main` mais a ligação com o Início |
| E5 | 2026-12-28 | `9c0349fa7c` | dev (Maestro, emulador Android) | passou | [PR 987](https://github.com/titsch-guilherme/my-family-pal/pull/987): jornada 03/62 com o roteiro desse commit; app Dev de `bfd18e1b2f` (PR 988), que só difere da `main` no cardápio e em componentes de alimentação |
| E6 | 2026-12-30 | `610699a451` | Local (Vitest e capturas no Chromium) | passou | [PR 1031](https://github.com/titsch-guilherme/my-family-pal/pull/1031); rodada completa do módulo: web-app: workouts 506, goals 180, ui-web 138, sem falha; capturas refeitas em `2cde7b2646`, em 97% ou mais; o código dessas telas não mudou até `610699a451` |
| E7 | 2026-12-30 | `610699a451` | Local (JVM, Gradle e capturas Roborazzi) | passou | [PR 1031](https://github.com/titsch-guilherme/my-family-pal/pull/1031); rodada completa do módulo: app-android: 1.219 testes, sem falha; capturas refeitas no PR 1008 |
| E8 | 2026-12-30 | `610699a451` | Local (swift test, macOS e Xcode, simulador de iPhone) | passou | [PR 1031](https://github.com/titsch-guilherme/my-family-pal/pull/1031); rodada completa do módulo: app-ios: Core 197, Workouts 623, Goals 204 e capturas do 03 138 testes, sem falha; capturas refeitas neste PR |
| E9 | 2026-12-30 | `610699a451` | dev (Maestro, emulador Android; app `dev` desse commit) | passou | [PR 1031](https://github.com/titsch-guilherme/my-family-pal/pull/1031); rodada completa do módulo: jornada `03/62-peso-em-libras` |
| E10 | 2026-12-30 | `610699a451` | dev (Maestro, simulador de iPhone; app `dev` desse commit) | passou | [PR 1031](https://github.com/titsch-guilherme/my-family-pal/pull/1031); rodada completa do módulo: jornada `03/62-peso-em-libras` |

## 3. RNF verificados junto

| RNF | Como foi verificado | Execução | Resultado |
|---|---|---|---|

## 4. Revalidações

Uma linha por rodada, escrita pelo `validacao.py revalidar` (`V1` = validação inicial).

| Rodada | Data | Artefatos alterados | Critérios reexecutados | Sem impacto (motivo) | Execução |
|---|---|---|---|---|---|
| V1 | 2026-12-30 | validação inicial | C01, C02, C03, C04, C05 | — | E6 |

## 5. Critérios retirados

Cenários removidos da história. A linha sai da tabela 1 e fica aqui com a última prova.

| Critério retirado | Retirado em | Rodada | Última execução | Resultado |
|---|---|---|---|---|

## 6. Desvios e observações

Nenhum.
