---
id: VAL-RF-APP-DADOS-002
status: rascunho
deriva_de: [01-requisitos-funcionais/00-compartilhado/capacidades/dados-e-conexao/historias-de-usuario]
afeta: [app-android, app-ios, web-app]
rf: RF-APP-DADOS-002
status_teste: automatizado   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-17
---

# Validação — RF-APP-DADOS-002 Puxar para atualizar

Requisito: [RF-APP-DADOS-002](../../../../01-requisitos-funcionais/00-compartilhado/capacidades/dados-e-conexao/historias-de-usuario/README.md#rf-app-dados-002--puxar-para-atualizar-decidido-em-2026-12-10-app-p-09) · capacidade `dados-e-conexao` · matriz: [RF-APP-DADOS-002](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por | Falta revalidar |
|---|---|---|---|---|
| RF | `RF-APP-DADOS-002` | `735260cfa537f150` | E2 | — |
| Cenário | `Puxar para atualizar no celular` | `87b108406f78c57b` | E2 | — |
| Cenário | `Puxar no meio da lista não atualiza` | `a38c8b1a632a1ed2` | E2 | — |
| Cenário | `Leitor de tela` | `facabfe54cf15af8` | E2 | — |
| Cenário | `Computador (decidido em 2026-12-10, APP-P-09)` | `0056315ab772f474` | E2 | — |
| Cenário | `Puxar sem conexão` | `f3fcb9a315cdfa01` | E2 | — |
| Cenário | `Tela de tarefa em andamento não tem puxar` | `e3d67b67d1be7c0a` | E2 | — |
| RN | `RN-APP-DADOS-003` | `e3cd96be6e8601d2` | E2 | — |
| Tela | `compartilhado/DadosEConexao` | `b1fbc59349abd50b` | E5 | and, ios |
| Componente | `ActionDock` | `d67f7589857e9fd0` | E4 | — |
| Componente | `Avatar` | `6401c9f0d21fa338` | E2 | — |
| Componente | `Badge` | `ee6d5a9ea892e214` | E2 | — |
| Componente | `Banner` | `ccded58ba9b878c6` | E2 | — |
| Componente | `Button` | `14619664fcc3d575` | E2 | — |
| Componente | `IconButton` | `9f61e15a74322502` | E2 | — |
| Componente | `ListItem` | `e28783b7588ad6d2` | E2 | — |
| Componente | `NavigationRail` | `6018bfc482d1154d` | E5 | and, ios |
| Componente | `ProgressBar` | `0eee6fe36a1ffd6d` | E2 | — |
| Componente | `Skeleton` | `8c231d77db883013` | E4 | — |
| Componente | `Snackbar` | `40edabe787a2d1cc` | E2 | — |
| Componente | `TabBar` | `09a5d97222cbf08e` | E2 | — |
| Componente | `TopBar` | `b587f4f3dccd38b7` | E2 | — |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-APP-DADOS-002` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Puxar para atualizar no celular | and | unidade | `codigo/apps/app-android/feature/family/src/test/kotlin/com/myfamilypal/feature/family/DataAndConnectionTest.kt` | Local (JVM, Gradle) | E4 | passou |
| C01 Puxar para atualizar no celular | ios | unidade | `codigo/apps/app-ios/Packages/Features/Family/Tests/MFPFeatureFamilyTests/DataAndConnectionTests.swift` | Local (swift test, macOS) | E4 | passou |
| C01 Puxar para atualizar no celular | web | unidade | `codigo/apps/web-app/modules/family/tests/rf-app-dados.test.tsx` | Local (Vitest) | E5 | passou |
| C02 Puxar no meio da lista não atualiza | web | unidade | `codigo/apps/web-app/modules/family/tests/rf-app-dados.test.tsx` | Local (Vitest) | E5 | passou |
| C03 Leitor de tela | and | unidade | `codigo/apps/app-android/feature/family/src/test/kotlin/com/myfamilypal/feature/family/DataAndConnectionTest.kt` | Local (JVM, Gradle) | E4 | passou |
| C03 Leitor de tela | web | mockado (React com adaptadores simulados) | `codigo/apps/web-app/modules/family/tests/rf-app-dados.test.tsx` | Local (Vitest) | E5 | passou |
| C04 Computador (decidido em 2026-12-10, APP-P-09) | and | unidade | `codigo/apps/app-android/feature/family/src/test/kotlin/com/myfamilypal/feature/family/DataAndConnectionTest.kt` | Local (JVM, Gradle) | E4 | passou |
| C04 Computador (decidido em 2026-12-10, APP-P-09) | ios | unidade | `codigo/apps/app-ios/Packages/Features/Family/Tests/MFPFeatureFamilyTests/DataAndConnectionTests.swift` | Local (swift test, macOS) | E4 | passou |
| C04 Computador (decidido em 2026-12-10, APP-P-09) | web | mockado (React com adaptadores simulados) | `codigo/apps/web-app/modules/family/tests/rf-app-dados.test.tsx` | Local (Vitest) | E5 | passou |
| C05 Puxar sem conexão | and | unidade | `codigo/apps/app-android/feature/family/src/test/kotlin/com/myfamilypal/feature/family/DataAndConnectionTest.kt` | Local (JVM, Gradle) | E4 | passou |
| C05 Puxar sem conexão | ios | unidade | `codigo/apps/app-ios/Packages/Features/Family/Tests/MFPFeatureFamilyTests/DataAndConnectionTests.swift` | Local (swift test, macOS) | E4 | passou |
| C05 Puxar sem conexão | web | mockado (React com adaptadores simulados) | `codigo/apps/web-app/modules/family/tests/rf-app-dados.test.tsx` | Local (Vitest) | E5 | passou |
| C03 Leitor de tela | ios | unidade | `codigo/apps/app-ios/Packages/Features/Family/Tests/MFPFeatureFamilyTests/DataAndConnectionTests.swift` | Local (swift test, macOS) | E4 | passou |
| C02 Puxar no meio da lista não atualiza | and | — | N/A — o gesto é o do sistema (PullToRefreshBox no Android, `.refreshable` no iOS), que só dispara com a lista no topo; o web, que tem o gesto próprio, tem teste | — | E3 | passou |
| C02 Puxar no meio da lista não atualiza | ios | — | N/A — o gesto é o do sistema (PullToRefreshBox no Android, `.refreshable` no iOS), que só dispara com a lista no topo; o web, que tem o gesto próprio, tem teste | — | E3 | passou |
| C06 Tela de tarefa em andamento não tem puxar | and | — | N/A — nenhuma tela de tarefa em andamento existe ainda (o treino em andamento é do módulo de Saúde); volta na validação dele | — | E3 | passou |
| C06 Tela de tarefa em andamento não tem puxar | ios | — | N/A — nenhuma tela de tarefa em andamento existe ainda (o treino em andamento é do módulo de Saúde); volta na validação dele | — | E3 | passou |
| C06 Tela de tarefa em andamento não tem puxar | web | — | N/A — nenhuma tela de tarefa em andamento existe ainda (o treino em andamento é do módulo de Saúde); volta na validação dele | — | E3 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-12 | `d7a7c448` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#43; anexos em `06-qualidade/auditorias-de-desenvolvimento/00-compartilhado/_local/` |
| E2 | 2026-12-12 | `14f79b35` | Local (swift test, macOS) | passou | PR titsch-guilherme/my-family-pal#43; anexos em `06-qualidade/auditorias-de-desenvolvimento/00-compartilhado/_local/` |
| E3 | 2026-12-12 | `338c0cf8` | Local (JVM e Gradle; swift test; Vitest; Maestro no emulador Android e no simulador iOS) | passou | PR titsch-guilherme/my-family-pal#48; suítes do 00 todas verdes (Android 246 + Maestro 10, iOS 42 + 87 + Maestro 10, web 86 + 60 + 28 + 25); anexos em `06-qualidade/auditorias-de-desenvolvimento/00-compartilhado/_local/` |
| E4 | 2026-12-17 | `b802ca6c` | Local macOS: Vitest e Chromium, Gradle JVM (Android) e swift test (iOS) | passou | PR titsch-guilherme/my-family-pal#256; web 620 testes, Android 581, iOS 359 (86 + 168 + 92 + 13 de captura); nenhuma falha |
| E5 | 2026-12-17 | `1833398ad` | Local macOS: Vitest e Chromium | passou | PR titsch-guilherme/my-family-pal#256; web: shell 80, família 158, metas 104, alimentos 129, treinos 164, receitas 31, ui-web 84 e navegação 44 testes; `check-keyboard.mjs` com 16 conferências; 28 capturas comparadas, todas acima de 95% |

## 3. RNF verificados junto

| RNF | Como foi verificado | Execução | Resultado |
|---|---|---|---|

## 4. Revalidações

Uma linha por rodada, escrita pelo `validacao.py revalidar` (`V1` = validação inicial).

| Rodada | Data | Artefatos alterados | Critérios reexecutados | Sem impacto (motivo) | Execução |
|---|---|---|---|---|---|
| V1 | 2026-12-12 | validação inicial | C01, C02, C03, C04, C05, C06 | — | E2 |
| V2 | 2026-12-12 | Tela `compartilhado/DadosEConexao` 400ab36f→bfce812c | C01, C02, C03, C04, C05, C06 | — | E3 |
| V3 | 2026-12-14 | Tela `compartilhado/DadosEConexao` bfce812c→814a2beb; Componente `NavigationRail` 1ef68b25→4feab192; Componente `Skeleton` novo | — | C01: a tela DadosEConexao só ganhou os estados primeiraVez e voltouDaCriacao, e o Skeleton só aparece no primeiro carregamento, sem efeito neste cenário; C02: a tela DadosEConexao só ganhou os estados primeiraVez e voltouDaCriacao, e o Skeleton só aparece no primeiro carregamento, sem efeito neste cenário; C03: a tela DadosEConexao só ganhou os estados primeiraVez e voltouDaCriacao, e o Skeleton só aparece no primeiro carregamento, sem efeito neste cenário; C04: a tela DadosEConexao só ganhou os estados primeiraVez e voltouDaCriacao, e o Skeleton só aparece no primeiro carregamento, sem efeito neste cenário; C05: a tela DadosEConexao só ganhou os estados primeiraVez e voltouDaCriacao, e o Skeleton só aparece no primeiro carregamento, sem efeito neste cenário; C06: a tela DadosEConexao só ganhou os estados primeiraVez e voltouDaCriacao, e o Skeleton só aparece no primeiro carregamento, sem efeito neste cenário | E3 |
| V4 | 2026-12-16 | Tela `compartilhado/DadosEConexao` 814a2beb→6ebdc280; Componente `ActionDock` 8b6041c4→d67f7589; Componente `Skeleton` c8647067→8c231d77 | C01, C02, C03, C04, C05, C06 | — | E4 |
| V5 | 2026-12-17 | só web: Tela `compartilhado/DadosEConexao` 6ebdc280→b1fbc593; Componente `NavigationRail` 4feab192→6018bfc4 | C01, C02, C03, C04, C05, C06 | — | E5 |

## 5. Critérios retirados

Cenários removidos da história. A linha sai da tabela 1 e fica aqui com a última prova.

| Critério retirado | Retirado em | Rodada | Última execução | Resultado |
|---|---|---|---|---|

## 6. Desvios e observações

Nenhum.
