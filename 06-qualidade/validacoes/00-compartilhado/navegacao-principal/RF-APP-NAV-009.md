---
id: VAL-RF-APP-NAV-009
status: rascunho
deriva_de: [01-requisitos-funcionais/00-compartilhado/capacidades/navegacao-principal/historias-de-usuario]
afeta: [app-android, web-app]
rf: RF-APP-NAV-009
status_teste: automatizado   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-26
---

# Validação — RF-APP-NAV-009 Endereços no navegador e "voltar"

Requisito: [RF-APP-NAV-009](../../../../01-requisitos-funcionais/00-compartilhado/capacidades/navegacao-principal/historias-de-usuario/README.md#rf-app-nav-009--endereços-no-navegador-e-voltar) · capacidade `navegacao-principal` · matriz: [RF-APP-NAV-009](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-APP-NAV-009` | `ea6ac85d839d7261` | E2 |
| Cenário | `Endereço de cada destino (decidido em 2026-12-10, APP-P-04)` | `811d32c9a243ea62` | E7 |
| Cenário | `Recarregar mantém o lugar` | `5cd0574217571db4` | E2 |
| Cenário | `Voltar e avançar do navegador` | `2be9e7c4b62a1746` | E2 |
| Cenário | `Voltar do Android numa tela interna` | `3646a44c0b9fc65b` | E2 |
| Cenário | `Voltar do Android na raiz de um destino (decidido em 2026-12-10, APP-P-02)` | `1621040d9ae5e920` | E2 |
| RN | `RN-APP-NAV-010` | `e37f29ca93a8d1d4` | E7 |
| RN | `RN-APP-NAV-011` | `fa06009cbf31cbf8` | E2 |
| Tela | `compartilhado/NavegacaoPrincipal` | `277dd7c82ff9c878` | E9 |
| Componente | `ActionDock` | `d67f7589857e9fd0` | E4 |
| Componente | `Avatar` | `6401c9f0d21fa338` | E2 |
| Componente | `Badge` | `ee6d5a9ea892e214` | E2 |
| Componente | `Button` | `14619664fcc3d575` | E2 |
| Componente | `Checkbox` | `ea5728feccf3b51b` | E4 |
| Componente | `Chip` | `7b4bc821aeb40fc0` | E7 |
| Componente | `IconButton` | `9f61e15a74322502` | E2 |
| Componente | `ListItem` | `e28783b7588ad6d2` | E2 |
| Componente | `NavigationRail` | `6018bfc482d1154d` | E6 |
| Componente | `ProgressBar` | `0eee6fe36a1ffd6d` | E6 |
| Componente | `SegmentedControl` | `7abe6fd2d73d2460` | E2 |
| Componente | `Sheet` | `3bc0c698c67722db` | E4 |
| Componente | `Snackbar` | `4043294fb5739ed8` | E7 |
| Componente | `TabBar` | `09a5d97222cbf08e` | E2 |
| Componente | `TopBar` | `b587f4f3dccd38b7` | E2 |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-APP-NAV-009` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Endereço de cada destino (decidido em 2026-12-10, APP-P-04) | web | unidade | `codigo/apps/web-app/shell/tests/navegacao-principal.test.tsx` | Local (Vitest) | E9 | passou |
| C05 Voltar do Android na raiz de um destino (decidido em 2026-12-10, APP-P-02) | and | unidade | `codigo/apps/app-android/core/navigation/src/test/kotlin/com/myfamilypal/core/navigation/MfpNavStateTest.kt` | Local (JVM, Gradle) | E8 | passou |
| C02 Recarregar mantém o lugar | web | mockado (React com adaptadores simulados) | `codigo/apps/web-app/shell/tests/navegacao-principal.test.tsx` | Local (Vitest) | E9 | passou |
| C03 Voltar e avançar do navegador | web | unidade | `codigo/apps/web-app/shell/tests/navegacao-principal.test.tsx` | Local (Vitest) | E9 | passou |
| C04 Voltar do Android numa tela interna | and | unidade | `codigo/apps/app-android/core/navigation/src/test/kotlin/com/myfamilypal/core/navigation/MfpNavigationRulesTest.kt` | Local (JVM, Gradle) | E8 | passou |
| C01 Endereço de cada destino (decidido em 2026-12-10, APP-P-04) | and | — | N/A — endereços são do web-app | — | E2 | passou |
| C02 Recarregar mantém o lugar | and | — | N/A — recarregar a página é do web-app | — | E2 | passou |
| C03 Voltar e avançar do navegador | and | — | N/A — voltar e avançar do navegador são do web-app | — | E2 | passou |
| C04 Voltar do Android numa tela interna | web | — | N/A — cenário do voltar do Android | — | E2 | passou |
| C05 Voltar do Android na raiz de um destino (decidido em 2026-12-10, APP-P-02) | web | — | N/A — cenário do voltar do Android | — | E2 | passou |
| C04 Voltar do Android numa tela interna | and | mockado (app Mock no JVM, Robolectric) | `codigo/apps/app-android/app/src/testMock/kotlin/com/myfamilypal/app/ui/NavigationSectionsMockedTest.kt` | Local (JVM, Gradle, app Mock) | E8 | passou |
| C05 Voltar do Android na raiz de um destino (decidido em 2026-12-10, APP-P-02) | and | mockado (app Mock no JVM, Robolectric) | `codigo/apps/app-android/app/src/testMock/kotlin/com/myfamilypal/app/ui/NavigationSectionsMockedTest.kt` | Local (JVM, Gradle, app Mock) | E8 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-12 | `d7a7c448` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#43; anexos em `06-qualidade/auditorias-de-desenvolvimento/00-compartilhado/_local/` |
| E2 | 2026-12-12 | `14f79b35` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#43; anexos em `06-qualidade/auditorias-de-desenvolvimento/00-compartilhado/_local/` |
| E3 | 2026-12-12 | `338c0cf8` | Local (JVM e Gradle; swift test; Vitest; Maestro no emulador Android e no simulador iOS) | passou | PR titsch-guilherme/my-family-pal#48; suítes do 00 todas verdes (Android 246 + Maestro 10, iOS 42 + 87 + Maestro 10, web 86 + 60 + 28 + 25); anexos em `06-qualidade/auditorias-de-desenvolvimento/00-compartilhado/_local/` |
| E4 | 2026-12-17 | `b802ca6c` | Local macOS: Vitest e Chromium, Gradle JVM (Android) e swift test (iOS) | passou | PR titsch-guilherme/my-family-pal#256; web 620 testes, Android 581, iOS 359 (86 + 168 + 92 + 13 de captura); nenhuma falha |
| E5 | 2026-12-17 | `1833398ad` | Local macOS: Vitest e Chromium | passou | PR titsch-guilherme/my-family-pal#256; web: shell 80, família 158, metas 104, alimentos 129, treinos 164, receitas 31, ui-web 84 e navegação 44 testes; `check-keyboard.mjs` com 16 conferências; 28 capturas comparadas, todas acima de 95% |
| E6 | 2026-12-26 | `3946baf3b` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#729; Android unit-jvm do 00: 1338 testes, nenhuma falha, com o voltar numa tela interna e na raiz de um destino no app Mock inteiro; capturas `nav-*` gravadas de novo, todas acima de 95% |
| E7 | 2026-12-26 | `3946baf3b` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#729; web: shell 157 e navegação 78 testes, nenhuma falha |
| E8 | 2026-12-26 | `61e1fe17e` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#729 com a main depois da junção; o protótipo ganhou dois itens na lista de Preferências, que nenhum critério deste RF usa; Android unit-jvm do 00: 1339 testes, nenhuma falha |
| E9 | 2026-12-26 | `61e1fe17e` | Local macOS: Vitest | passou | PR titsch-guilherme/my-family-pal#729 com a main depois da junção; o protótipo ganhou dois itens na lista de Preferências, que nenhum critério deste RF usa; web: shell 160 e navegação 78 testes, nenhuma falha |

## 3. RNF verificados junto

| RNF | Como foi verificado | Execução | Resultado |
|---|---|---|---|

## 4. Revalidações

Uma linha por rodada, escrita pelo `validacao.py revalidar` (`V1` = validação inicial).

| Rodada | Data | Artefatos alterados | Critérios reexecutados | Sem impacto (motivo) | Execução |
|---|---|---|---|---|---|
| V1 | 2026-12-12 | validação inicial | C01, C02, C03, C04, C05 | — | E2 |
| V2 | 2026-12-12 | Tela `compartilhado/NavegacaoPrincipal` 0902a098→6c0eaae2 | C01, C02, C03, C04, C05 | — | E3 |
| V3 | 2026-12-16 | Tela `compartilhado/NavegacaoPrincipal` 6c0eaae2→5bd0f43f; Componente `ActionDock` 8b6041c4→d67f7589; Componente `Checkbox` novo; Componente `NavigationRail` 1ef68b25→4feab192; Componente `Sheet` 893ee580→3bc0c698 | C01, C02, C03, C04, C05 | — | E4 |
| V4 | 2026-12-17 | só web: Tela `compartilhado/NavegacaoPrincipal` 5bd0f43f→43a54089; Componente `Chip` novo; Componente `NavigationRail` 4feab192→6018bfc4; Componente `ProgressBar` novo | C01, C02, C03, C04, C05 | — | E5 |
| V5 | 2026-12-26 | só and: Cenário `Endereço de cada destino (decidido em 2026-12-10, APP-P-04)` 92b2232c→811d32c9; RN `RN-APP-NAV-010` 5b7b60ad→e37f29ca; Tela `compartilhado/NavegacaoPrincipal` 43a54089→80f0209a; Componente `Chip` e8dd6477→7b4bc821; Componente `NavigationRail` falta em and; Componente `ProgressBar` falta em and; Componente `Snackbar` 40edabe7→4043294f | C01, C02, C03, C04, C05 | — | E6 |
| V6 | 2026-12-26 | só web: Cenário `Endereço de cada destino (decidido em 2026-12-10, APP-P-04)` falta em web; RN `RN-APP-NAV-010` falta em web; Tela `compartilhado/NavegacaoPrincipal` falta em web; Componente `Chip` falta em web; Componente `Snackbar` falta em web | C01, C02, C03, C04, C05 | — | E7 |
| V7 | 2026-12-26 | só and: Tela `compartilhado/NavegacaoPrincipal` 80f0209a→277dd7c8 | C01, C02, C03, C04, C05 | — | E8 |
| V8 | 2026-12-26 | só web: Tela `compartilhado/NavegacaoPrincipal` falta em web | C01, C02, C03, C04, C05 | — | E9 |

## 5. Critérios retirados

Cenários removidos da história. A linha sai da tabela 1 e fica aqui com a última prova.

| Critério retirado | Retirado em | Rodada | Última execução | Resultado |
|---|---|---|---|---|

## 6. Desvios e observações

Nenhum.
