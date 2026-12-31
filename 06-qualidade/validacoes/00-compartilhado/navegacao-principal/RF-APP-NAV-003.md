---
id: VAL-RF-APP-NAV-003
status: rascunho
deriva_de: [01-requisitos-funcionais/00-compartilhado/capacidades/navegacao-principal/historias-de-usuario]
afeta: [app-android, app-ios, web-app]
rf: RF-APP-NAV-003
status_teste: automatizado   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-31
---

# Validação — RF-APP-NAV-003 Trocar de destino sem perder o lugar

Requisito: [RF-APP-NAV-003](../../../../01-requisitos-funcionais/00-compartilhado/capacidades/navegacao-principal/historias-de-usuario/README.md#rf-app-nav-003--trocar-de-destino-sem-perder-o-lugar) · capacidade `navegacao-principal` · matriz: [RF-APP-NAV-003](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-APP-NAV-003` | `85f53c3da88e5f78` | E2 |
| Cenário | `Voltar a um destino retoma onde parou` | `f39dfde093908dc5` | E2 |
| Cenário | `Rascunho não se perde ao trocar de destino` | `8bf5f5d2e3faf243` | E2 |
| Cenário | `Tocar no destino atual volta à raiz (decidido em 2026-12-10, APP-P-01)` | `eeb38ef3df486d50` | E2 |
| Cenário | `Tocar no destino atual já na raiz rola ao topo (decidido em 2026-12-10, APP-P-01)` | `e70ac8598e0898ce` | E2 |
| RN | `RN-APP-NAV-004` | `23e5b44991a8f628` | E2 |
| RN | `RN-APP-NAV-005` | `f3aa8ea172b2c940` | E2 |
| Tela | `compartilhado/NavegacaoPrincipal` | `c80090f4133ecc44` | E12 |
| Componente | `ActionDock` | `d67f7589857e9fd0` | E5 |
| Componente | `Avatar` | `6401c9f0d21fa338` | E2 |
| Componente | `Badge` | `ee6d5a9ea892e214` | E2 |
| Componente | `Button` | `14619664fcc3d575` | E2 |
| Componente | `Checkbox` | `ea5728feccf3b51b` | E4 |
| Componente | `Chip` | `7b4bc821aeb40fc0` | E9 |
| Componente | `IconButton` | `9f61e15a74322502` | E2 |
| Componente | `ListItem` | `e28783b7588ad6d2` | E2 |
| Componente | `NavigationRail` | `6018bfc482d1154d` | E9 |
| Componente | `ProgressBar` | `0eee6fe36a1ffd6d` | E9 |
| Componente | `SegmentedControl` | `7abe6fd2d73d2460` | E2 |
| Componente | `Sheet` | `3bc0c698c67722db` | E5 |
| Componente | `Snackbar` | `4043294fb5739ed8` | E9 |
| Componente | `TabBar` | `09a5d97222cbf08e` | E2 |
| Componente | `TopBar` | `b587f4f3dccd38b7` | E2 |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-APP-NAV-003` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Voltar a um destino retoma onde parou | and | unidade | `codigo/apps/app-android/core/navigation/src/test/kotlin/com/myfamilypal/core/navigation/MfpNavStateTest.kt` | Local (JVM, Gradle) | E11 | passou |
| C01 Voltar a um destino retoma onde parou | web | mockado (React com adaptadores simulados) | `codigo/apps/web-app/shell/tests/navegacao-principal.test.tsx` | Local (Vitest) | E10 | passou |
| C03 Tocar no destino atual volta à raiz (decidido em 2026-12-10, APP-P-01) | and | unidade | `codigo/apps/app-android/core/navigation/src/test/kotlin/com/myfamilypal/core/navigation/MfpNavStateTest.kt` | Local (JVM, Gradle) | E11 | passou |
| C03 Tocar no destino atual volta à raiz (decidido em 2026-12-10, APP-P-01) | web | mockado (React com adaptadores simulados) | `codigo/apps/web-app/shell/tests/navegacao-principal.test.tsx` | Local (Vitest) | E10 | passou |
| C04 Tocar no destino atual já na raiz rola ao topo (decidido em 2026-12-10, APP-P-01) | and | unidade | `codigo/apps/app-android/core/navigation/src/test/kotlin/com/myfamilypal/core/navigation/MfpNavStateTest.kt` | Local (JVM, Gradle) | E11 | passou |
| C04 Tocar no destino atual já na raiz rola ao topo (decidido em 2026-12-10, APP-P-01) | web | mockado (React com adaptadores simulados) | `codigo/apps/web-app/shell/tests/navegacao-principal.test.tsx` | Local (Vitest) | E10 | passou |
| C01 Voltar a um destino retoma onde parou | ios | unidade | `codigo/apps/app-ios/Packages/Core/Tests/MFPNavigationTests/AppRouterTests.swift` | Local (swift test, macOS) | E12 | passou |
| C02 Rascunho não se perde ao trocar de destino | and | unidade | `codigo/apps/app-android/core/navigation/src/test/kotlin/com/myfamilypal/core/navigation/MfpNavigationRulesTest.kt` | Local (JVM, Gradle) | E11 | passou |
| C03 Tocar no destino atual volta à raiz (decidido em 2026-12-10, APP-P-01) | ios | unidade | `codigo/apps/app-ios/Packages/Core/Tests/MFPNavigationTests/AppRouterTests.swift` | Local (swift test, macOS) | E12 | passou |
| C04 Tocar no destino atual já na raiz rola ao topo (decidido em 2026-12-10, APP-P-01) | ios | unidade | `codigo/apps/app-ios/Packages/Core/Tests/MFPNavigationTests/AppRouterTests.swift` | Local (swift test, macOS) | E12 | passou |
| C02 Rascunho não se perde ao trocar de destino | ios | — | N/A — o campo de mensagem do Assistente ainda não existe; no Android, o teste do mecanismo (estado salvo das outras pilhas) cobre; volta na validação do Assistente (DEC-034) | — | E3 | passou |
| C02 Rascunho não se perde ao trocar de destino | web | — | N/A — o campo de mensagem do Assistente ainda não existe; no Android, o teste do mecanismo (estado salvo das outras pilhas) cobre; volta na validação do Assistente (DEC-034) | — | E3 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-12 | `d7a7c448` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#43; anexos em `06-qualidade/auditorias-de-desenvolvimento/00-compartilhado/_local/` |
| E2 | 2026-12-12 | `14f79b35` | Local (swift test, macOS) | passou | PR titsch-guilherme/my-family-pal#43; anexos em `06-qualidade/auditorias-de-desenvolvimento/00-compartilhado/_local/` |
| E3 | 2026-12-12 | `338c0cf8` | Local (JVM e Gradle; swift test; Vitest; Maestro no emulador Android e no simulador iOS) | passou | PR titsch-guilherme/my-family-pal#48; suítes do 00 todas verdes (Android 246 + Maestro 10, iOS 42 + 87 + Maestro 10, web 86 + 60 + 28 + 25); anexos em `06-qualidade/auditorias-de-desenvolvimento/00-compartilhado/_local/` |
| E4 | 2026-12-17 | `a3072a99` | Local macOS: Vitest, Gradle JVM (Android) e swift test (iOS) | passou | main depois do PR titsch-guilherme/my-family-pal#260; Android `core/navigation` 49 testes; iOS `Core` 88 (swift test); web-app shell 77; nenhuma falha |
| E5 | 2026-12-17 | `b802ca6c` | Local macOS: Vitest e Chromium, Gradle JVM (Android) e swift test (iOS) | passou | PR titsch-guilherme/my-family-pal#256; web 620 testes, Android 581, iOS 359 (86 + 168 + 92 + 13 de captura); nenhuma falha |
| E6 | 2026-12-17 | `1833398ad` | Local macOS: Vitest e Chromium | passou | PR titsch-guilherme/my-family-pal#256; web: shell 80, família 158, metas 104, alimentos 129, treinos 164, receitas 31, ui-web 84 e navegação 44 testes; `check-keyboard.mjs` com 16 conferências; 28 capturas comparadas, todas acima de 95% |
| E7 | 2026-12-26 | `fa9f48b1ea` | Local (Vitest e Chromium) | passou | [PR 808](https://github.com/titsch-guilherme/my-family-pal/pull/808); web-app: workouts 418, goals 132, ui-web 135, shell 157; servico-saude: command-side 304, query-side 181; anexos em `06-qualidade/auditorias-de-desenvolvimento/03-saude-e-exercicios/_local/`; `check-keyboard.mjs` com 16 conferências |
| E8 | 2026-12-26 | `d42ec084b` | CI ci-app-android (JVM, na `main`) | passou | [run 51869303169](https://github.com/titsch-guilherme/my-family-pal/actions/runs/51869303169); todos os módulos, antes do PR 808, que não muda o Android |
| E9 | 2026-12-24 | `b81f7090e` | Local (swift test, macOS) | passou | PR titsch-guilherme/my-family-pal#544; Core 114 testes. O MFPNavigation e os testes dele só mudaram num comentário depois, e o PR 808 não muda o iPhone; não foi rodado de novo |
| E10 | 2026-12-31 | `7408d21679` | Local (Vitest e Chromium) | passou | [PR 1088](https://github.com/titsch-guilherme/my-family-pal/pull/1088); web-app: shell 223, family 240, foods 362, workouts 511, ui-web 139; `check-keyboard.mjs` com 85 conferências; anexos em `06-qualidade/auditorias-de-desenvolvimento/00-compartilhado/_local/` |
| E11 | 2026-12-31 | `97b662cc22` | CI ci-app-android (JVM, na `main`) | passou | [run 52965562270](https://github.com/titsch-guilherme/my-family-pal/actions/runs/52965562270); todos os módulos, na `main` de onde saiu o [PR 1088](https://github.com/titsch-guilherme/my-family-pal/pull/1088), que não muda o Android |
| E12 | 2026-12-31 | `98ddc0b6c1` | Local (swift test, macOS) | passou | [PR 1062](https://github.com/titsch-guilherme/my-family-pal/pull/1062); Core 206 testes. O MFPNavigation e os testes dele não mudaram depois, e o [PR 1088](https://github.com/titsch-guilherme/my-family-pal/pull/1088) não muda o iPhone; não foi rodado de novo |

## 3. RNF verificados junto

| RNF | Como foi verificado | Execução | Resultado |
|---|---|---|---|

## 4. Revalidações

Uma linha por rodada, escrita pelo `validacao.py revalidar` (`V1` = validação inicial).

| Rodada | Data | Artefatos alterados | Critérios reexecutados | Sem impacto (motivo) | Execução |
|---|---|---|---|---|---|
| V1 | 2026-12-12 | validação inicial | C01, C02, C03, C04 | — | E2 |
| V2 | 2026-12-12 | Tela `compartilhado/NavegacaoPrincipal` 0902a098→6c0eaae2 | C01, C02, C03, C04 | — | E3 |
| V3 | 2026-12-16 | Tela `compartilhado/NavegacaoPrincipal` 6c0eaae2→2277e5bf; Componente `Checkbox` novo; Componente `NavigationRail` 1ef68b25→4feab192; Componente `Sheet` 893ee580→d93df143 | C01, C02, C03, C04 | — | E4 |
| V4 | 2026-12-16 | Tela `compartilhado/NavegacaoPrincipal` 2277e5bf→5bd0f43f; Componente `ActionDock` 8b6041c4→d67f7589; Componente `Sheet` d93df143→3bc0c698 | C01, C02, C03, C04 | — | E5 |
| V5 | 2026-12-17 | só web: Tela `compartilhado/NavegacaoPrincipal` 5bd0f43f→43a54089; Componente `Chip` novo; Componente `NavigationRail` 4feab192→6018bfc4; Componente `ProgressBar` novo | C01, C02, C03, C04 | — | E6 |
| V6 | 2026-12-26 | só web: Tela `compartilhado/NavegacaoPrincipal` 43a54089→80f0209a; Componente `Chip` e8dd6477→7b4bc821; Componente `NavigationRail` falta em and, ios; Componente `ProgressBar` falta em and, ios; Componente `Snackbar` 40edabe7→4043294f | C01, C02, C03, C04 | — | E7 |
| V7 | 2026-12-26 | só and: Tela `compartilhado/NavegacaoPrincipal` falta em and, ios; Componente `Chip` falta em and, ios; Componente `NavigationRail` falta em and, ios; Componente `ProgressBar` falta em and, ios; Componente `Snackbar` falta em and, ios | C01, C02, C03, C04 | — | E8 |
| V8 | 2026-12-26 | só ios: Tela `compartilhado/NavegacaoPrincipal` falta em ios; Componente `Chip` falta em ios; Componente `NavigationRail` falta em ios; Componente `ProgressBar` falta em ios; Componente `Snackbar` falta em ios | C01, C02, C03, C04 | — | E9 |
| V9 | 2026-12-31 | só web: Tela `compartilhado/NavegacaoPrincipal` 80f0209a→c80090f4 | C01, C02, C03, C04 | — | E10 |
| V10 | 2026-12-31 | só and: Tela `compartilhado/NavegacaoPrincipal` falta em and, ios | C01, C02, C03, C04 | — | E11 |
| V11 | 2026-12-31 | só ios: Tela `compartilhado/NavegacaoPrincipal` falta em ios | C01, C02, C03, C04 | — | E12 |

## 5. Critérios retirados

Cenários removidos da história. A linha sai da tabela 1 e fica aqui com a última prova.

| Critério retirado | Retirado em | Rodada | Última execução | Resultado |
|---|---|---|---|---|

## 6. Desvios e observações

- 2026-12-17: a RN-APP-NAV-004 também vale para os formulários. No web, "Adicionar membro" guarda o nome e a opção ao trocar de destino (`codigo/apps/web-app/modules/family/tests/rf-app-nav-003.test.tsx`, Vitest, passou). O caso C02 continua `N/A` no web, porque o cenário é da mensagem do Assistente (DEC-578). Os outros formulários estão na DIV-160.
- 2026-12-26: no web, os formulários da Saúde também guardam o rascunho ao trocar de destino (`codigo/apps/web-app/modules/workouts/tests/rf-app-nav-003.test.tsx` e `codigo/apps/web-app/modules/goals/tests/rf-app-nav-003.test.tsx`, Vitest, passaram na E7).
- 2026-12-31: os formulários de alimento (novo e editar, também pelos ingredientes) guardam o rascunho ao trocar de destino (`codigo/apps/web-app/modules/foods/tests/rf-app-nav-003.test.tsx`, Vitest, passou na E10). Com isso a DIV-160 fecha.
