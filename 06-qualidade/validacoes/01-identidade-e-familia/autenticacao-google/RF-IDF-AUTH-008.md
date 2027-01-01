---
id: VAL-RF-IDF-AUTH-008
status: rascunho
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia/capacidades/autenticacao-google/historias-de-usuario]
afeta: [web-app, app-android, app-ios]
rf: RF-IDF-AUTH-008
status_teste: automatizado   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2027-01-01
---

# Validação — RF-IDF-AUTH-008 Sair da conta

Requisito: [RF-IDF-AUTH-008](../../../../01-requisitos-funcionais/01-identidade-e-familia/capacidades/autenticacao-google/historias-de-usuario/README.md#rf-idf-auth-008--sair-da-conta) · capacidade `autenticacao-google` · matriz: [RF-IDF-AUTH-008](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-IDF-AUTH-008` | `1978500b77ef85ac` | E2 |
| Cenário | `Sair da conta` | `451a61638e1bc859` | E2 |
| Cenário | `Sair da conta não é sair da família` | `00caf9c1dcba779a` | E2 |
| RN | `RN-IDF-AUTH-007` | `a6a9c2d97d90e492` | E2 |
| Tela | `identidade-e-familia/CriarFamilia` | `1cebb4dac0faaf0d` | E2 |
| Tela | `identidade-e-familia/PerfilAdulto` | `7451d71a75d1abf1` | E10 |
| Componente | `Avatar` | `6401c9f0d21fa338` | E2 |
| Componente | `Badge` | `ee6d5a9ea892e214` | E2 |
| Componente | `Banner` | `ccded58ba9b878c6` | E2 |
| Componente | `Button` | `14619664fcc3d575` | E2 |
| Componente | `Card` | `45548f5420e11dbb` | E5 |
| Componente | `Field` | `d52ff7b13a7cc200` | E2 |
| Componente | `IconButton` | `9f61e15a74322502` | E2 |
| Componente | `ListItem` | `e28783b7588ad6d2` | E5 |
| Componente | `NavigationRail` | `6018bfc482d1154d` | E5 |
| Componente | `ProgressBar` | `0eee6fe36a1ffd6d` | E2 |
| Componente | `Sheet` | `3bc0c698c67722db` | E5 |
| Componente | `TopBar` | `b587f4f3dccd38b7` | E2 |
| Fluxo | `identidade-e-familia/01-entrada` | `4ce184758e7f2cd7` | E4 |
| Fluxo | `identidade-e-familia/04-perfil-sair-e-excluir-conta` | `4bf12c461788c266` | E4 |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-IDF-AUTH-008` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Sair da conta | web | unidade + UI (jsdom) | `codigo/apps/web-app/modules/account/tests/rf-idf-auth.test.tsx` | Local (Vitest) | E17 | passou |
| C01 Sair da conta | web | componente (o que fica no aparelho, DIV-2120) | `codigo/apps/web-app/shell/tests/rf-idf-auth-008.test.tsx` | Local (Vitest) | E17 | passou |
| C01 Sair da conta | web | componente (outra conta depois de a sessão expirar, DIV-2500) | `codigo/apps/web-app/shell/tests/rf-idf-auth-008-outra-conta.test.tsx` | Local (Vitest) | E17 | passou |
| C01 Sair da conta | web | integração (app inteiro com todos os módulos, servidor falso) | `codigo/apps/web-app/shell/tests/rf-idf-convite-013-nada-da-familia-anterior.test.tsx` | Local (Vitest) | E17 | passou |
| C01 Sair da conta | web | E2E (Playwright contra dev, conta de teste) | `codigo/e2e-web/journeys/01-identidade-e-familia/01-primeiro-acesso.spec.mjs` | dev | E14 | passou |
| C01 Sair da conta | web | unidade (renovação respondida depois de outra pessoa entrar, DIV-2808) | `codigo/pacotes/web-auth/tests/late-renewal.test.ts` | Local (Vitest) | E17 | passou |
| C01 Sair da conta | and | unidade (ViewModel + gateway em memória) | `codigo/apps/app-android/feature/account/src/test/kotlin/com/myfamilypal/feature/account/AccountTest.kt` | Local (JVM, Gradle) | E8 | passou |
| C01 Sair da conta | and | mockado (tela no Robolectric Compose) | `codigo/apps/app-android/feature/account/src/test/kotlin/com/myfamilypal/feature/account/RfIdfAuth008Test.kt` | Local (JVM, Gradle) | E8 | passou |
| C01 Sair da conta | and | E2E (Maestro caixa preta contra dev: sem conexão, e outra conta entra depois) | `codigo/e2e-mobile/flows/01-identidade-e-familia/08-sair-sem-conexao.yaml` | dev | E9 | passou |
| C01 Sair da conta | ios | unidade (modelo + gateway em memória) | `codigo/apps/app-ios/Packages/Features/Account/Tests/MFPFeatureAccountTests/AccountTests.swift` | Local (swift test, macOS) | E4 | passou |
| C01 Sair da conta | ios | unidade (memória do módulo) | `codigo/apps/app-ios/Packages/Features/Home/Tests/MFPFeatureHomeTests/SignOutTests.swift` | Local (swift test, macOS) | E10 | passou |
| C01 Sair da conta | ios | unidade (memória do módulo) | `codigo/apps/app-ios/Packages/Features/Recipes/Tests/MFPFeatureRecipesTests/SignOutTests.swift` | Local (swift test, macOS) | E10 | passou |
| C01 Sair da conta | ios | unidade (memória do módulo) | `codigo/apps/app-ios/Packages/Features/Foods/Tests/MFPFeatureFoodsTests/SignOutTests.swift` | Local (swift test, macOS) | E10 | passou |
| C01 Sair da conta | ios | unidade (memória do módulo) | `codigo/apps/app-ios/Packages/Features/Menu/Tests/MFPFeatureMenuTests/SignOutTests.swift` | Local (swift test, macOS) | E10 | passou |
| C01 Sair da conta | ios | unidade (memória do módulo) | `codigo/apps/app-ios/Packages/Features/Family/Tests/MFPFeatureFamilyTests/SignOutTests.swift` | Local (swift test, macOS) | E10 | passou |
| C02 Sair da conta não é sair da família | web | componente (React Testing Library + gateway fake) | `codigo/apps/web-app/modules/family/tests/rf-idf-auth.test.tsx` | Local (Vitest) | E17 | passou |
| C02 Sair da conta não é sair da família | web | E2E (Playwright contra dev, conta de teste) | `codigo/e2e-web/journeys/01-identidade-e-familia/01-primeiro-acesso.spec.mjs` | dev | E14 | passou |
| C02 Sair da conta não é sair da família | and | unidade (ViewModel, Robolectric Compose ou JVM) | `codigo/apps/app-android/feature/family/src/test/kotlin/com/myfamilypal/feature/family/FamilyRulesScenariosTest.kt` | Local (JVM, Gradle) | E8 | passou |
| C02 Sair da conta não é sair da família | ios | unidade (modelo + gateway em memória) | `codigo/apps/app-ios/Packages/Features/Family/Tests/MFPFeatureFamilyTests/FamilyScenarioTests.swift` | Local (swift test, macOS) | E4 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-09 | `a75d4f4` | Local macOS: Vitest (serviço, web-app), Gradle JVM (Android), swift test (iOS) | passou | branch `claude/project-thread-c521po`; ainda sem CI nem PR |
| E2 | 2026-12-12 | `623c7d32` | Local macOS: Vitest (serviço, web-app, landing-page), Gradle JVM e Roborazzi (Android), swift test e snapshots (iOS), Maestro no emulador Android e no simulador iOS | passou | PR titsch-guilherme/my-family-pal#26 (branch `claude/project-thread-mt46xf`); anexos em `06-qualidade/auditorias-de-desenvolvimento/01-identidade-e-familia/_local/`. Suítes: serviço 92+41, web-app 16+67+48+28, landing 160, Android 264 JVM + 22 Maestro, iOS 22+72+20 + 15 snapshots + 22 Maestro; todas passaram. |
| E3 | 2026-12-13 | `94167b3e` | Local macOS: Vitest (serviço, web-app), Gradle JVM (Android), swift test (iOS) | passou | PR titsch-guilherme/my-family-pal#73 (branch `claude/project-thread-llpxgm`, DIV-015, DEC-059); serviço 94 command-side + 42 query-side, web-app todos os módulos (family 87, goals 59), Android `testDebugUnitTest` de todos os módulos, iOS Family 87 e Goals 66; nenhum falhou. Maestro e snapshots não reexecutados nesta rodada (sem emulador ligado) |
| E4 | 2026-12-23 | `6fc314770` | Local macOS: Gradle JVM (Android) e swift test (iOS) | passou | a mesma execução da E9 do RF-IDF-AUTH-005, no [PR 463](https://github.com/titsch-guilherme/my-family-pal/pull/463): Android família 356 e conta 39; iOS família 232 e conta 30. O código dos dois apps e o design deste RF são idênticos nos commits `6fc314770` e `0679a7923` |
| E5 | 2026-12-24 | `0679a7923` | Local Linux (nuvem): Vitest (web-app) e capturas no Chromium | passou | PR do aviso no perfil sem família (branch `claude/project-thread-owc9ju`); web: conta 24, família 189 e teclado 16; capturas de `perfil-proprio`, `sair-conta` e `criar-familia` de 99,8% a 100% |
| E6 | 2026-12-26 | `45674032c` | Local Linux (nuvem): Vitest (web-app), teclado e capturas no Chromium | passou | PR titsch-guilherme/my-family-pal#807 (branch `claude/sair-da-conta-web`, DIV-2120); web: conta 24, família 199, shell 160 e teclado 16; 16 capturas do módulo, a menor em 99,0% do protótipo. Num navegador de verdade, o rascunho de receita some da aba depois de "Sair da conta" |
| E7 | 2026-12-26 | `ee67a33826` | Local Linux (nuvem): Vitest (web-app) e capturas no Chromium | passou | PR titsch-guilherme/my-family-pal#879; web: conta 40, família 223, shell 212, web-auth 63 |
| E8 | 2026-12-27 | `0f73274866` | Local Linux (nuvem): Gradle JVM e Roborazzi (Android) | passou | PR titsch-guilherme/my-family-pal#897 (branch `claude/sair-sem-conexao-android`), DIV-2165, DIV-2166 e DIV-2210; suíte JVM do app inteira, 3.580 testes, nenhum falhou; capturas `login`, `termos`, `perfil-proprio`, `sair-conta` e `criar-familia` refeitas, todas em 95% ou mais do protótipo. Prova no aparelho na E9 |
| E9 | 2026-12-27 | `74e5f51939` | dev (Maestro, emulador Android; app `dev` desse commit) | passou | PR titsch-guilherme/my-family-pal#897; jornadas `01/08-sair-sem-conexao` (nova: sai em modo avião e entra com outra conta), `01/01-primeiro-acesso`, `01/07-o-que-o-dependente-com-conta-faz` e `00/01-navegacao-e-dados`, 4 de 4. No mesmo commit, a suíte JVM do app inteira: 3.582 testes, nenhum falhou |
| E10 | 2026-12-26 | `9899f4db3` | Local (swift test, macOS) | passou | branch `local/saida-da-conta`, PR a abrir; a conta seguinte não vê o que ficou na memória do app (DIV-1995): Início 59, Receitas 63, Alimentos 201, Cardápio 100 e Família 249. `SignOutCleanupTests` do app Mock ainda por rodar no simulador |
| E11 | 2026-12-28 | `ed9bccdb0` | Local Linux (nuvem): Vitest (web-app) | passou | PR da branch `claude/project-thread-uzxwnb`, DIV-2500; web: shell 220, conta 49, família 230, web-auth 72, web-runtime 7, e os outros módulos sem falha |
| E12 | 2026-12-28 | `84fa02eb3` | Local Linux (nuvem): Vitest (web-app) e Chromium com o build de produção e API simulada | passou | PR titsch-guilherme/my-family-pal#1009, DIV-2500 e DIV-2501, com o caso de duas abas; web: shell 223, conta 49, família 230, web-auth 75, web-runtime 7, e os outros módulos sem falha |
| E13 | 2027-01-01 | `a00392ccee` | Local Linux (nuvem): Vitest (web-app) e capturas no Chromium | passou | [PR 1180](https://github.com/titsch-guilherme/my-family-pal/pull/1180), DIV-2772; troca de conta pelo convite, também com o botão voltar do navegador; web: shell 251, família 240, conta 49 e os outros módulos sem falha; 25 capturas do módulo a partir de 99,8% do protótipo |
| E14 | 2027-01-01 | `62bfe86296` | dev (Playwright, Chromium na nuvem) | passou | [PR 1180](https://github.com/titsch-guilherme/my-family-pal/pull/1180), antes do merge: web-app inteiro desta branch servido na nuvem, com os serviços de dev publicados; jornada 01/01 na primeira tentativa, 12:31 UTC |
| E15 | 2027-01-01 | `2835562b85` | Local Linux (nuvem): Vitest (web-app) | passou | [PR 1190](https://github.com/titsch-guilherme/my-family-pal/pull/1190), `DIV-2783`; sair da conta em outra aba, com o aviso entre abas simulado; web: shell 257, família 240, web-auth 80 |
| E16 | 2027-01-01 | `a1cbe1487d` | Local Linux (nuvem): Vitest (web) e capturas no Chromium | passou | [PR 1209](https://github.com/titsch-guilherme/my-family-pal/pull/1209), `DIV-2786`: sem conseguir renovar a sessão agora, o pedido conta como falha de rede, e as rotas públicas seguem abrindo; web-auth 90, web-networking 64, web-runtime 8, família 241, conta 49, shell 257 e teclado 70, sem falha; capturas do login, da conta e do convite refeitas, 99,6% ou mais |
| E17 | 2027-01-01 | `47d73b7f96` | Local Linux (nuvem): Vitest (web) | passou | [PR 1246](https://github.com/titsch-guilherme/my-family-pal/pull/1246), `DIV-2808`: a resposta atrasada de uma renovação não mexe na sessão de quem entrou depois; web-auth 98, shell 258, família 242, conta 49 e administração 284 |

## 3. RNF verificados junto

| RNF | Como foi verificado | Execução | Resultado |
|---|---|---|---|

## 4. Revalidações

Uma linha por rodada, escrita pelo `validacao.py revalidar` (`V1` = validação inicial).

| Rodada | Data | Artefatos alterados | Critérios reexecutados | Sem impacto (motivo) | Execução |
|---|---|---|---|---|---|
| V1 | 2026-12-11 | validação inicial | C01, C02 | — | E2 |
| V2 | 2026-12-13 | Tela `identidade-e-familia/PerfilAdulto` 232bcbdb→2efc7bd7; Componente `NavigationRail` 1ef68b25→4feab192; Componente `Sheet` 893ee580→d93df143 | C01, C02 | — | E3 |
| V3 | 2026-12-24 | só and, ios: Tela `identidade-e-familia/PerfilAdulto` 2efc7bd7→b56b3a43; Componente `Card` b0220584→45548f54; Componente `ListItem` novo; Componente `NavigationRail` 4feab192→6018bfc4; Componente `Sheet` d93df143→3bc0c698 | C01, C02 | — | E4 |
| V4 | 2026-12-24 | só web: Tela `identidade-e-familia/PerfilAdulto` falta em web; Componente `Card` falta em web; Componente `ListItem` falta em web; Componente `NavigationRail` falta em web; Componente `Sheet` falta em web | C01, C02 | — | E5 |
| V5 | 2026-12-26 | só web: Tela `identidade-e-familia/PerfilAdulto` b56b3a43→9b3085db; Fluxo `identidade-e-familia/01-entrada` 478aeb6d→4ce18475; Fluxo `identidade-e-familia/04-perfil-sair-e-excluir-conta` 44ea7df8→4bf12c46 | C01, C02 | — | E6 |
| V6 | 2026-12-26 | só and, ios: Tela `identidade-e-familia/PerfilAdulto` falta em and, ios; Fluxo `identidade-e-familia/01-entrada` falta em and, ios; Fluxo `identidade-e-familia/04-perfil-sair-e-excluir-conta` falta em and, ios | — | C01: só texto, a r34 do 01 (DEC-1662) completou a lista de telas, estados e requisitos nos README, e o protótipo e o gesto de sair da conta não mudaram; C02: só texto, a r34 do 01 (DEC-1662) completou a lista de telas, estados e requisitos nos README, e o protótipo e o gesto de sair da conta não mudaram | E4 |
| V7 | 2026-12-26 | só web: Tela `identidade-e-familia/PerfilAdulto` 9b3085db→28a209a2 | C01, C02 | — | E7 |
| V8 | 2026-12-26 | só and: Tela `identidade-e-familia/PerfilAdulto` falta em and, ios | — | C01: a DIV-2193 só acrescentou ao protótipo o estado senhaTrocada do próprio perfil, e os estados deste cenário não mudaram; C02: a DIV-2193 só acrescentou ao protótipo o estado senhaTrocada do próprio perfil, e os estados deste cenário não mudaram | E7 |
| V9 | 2026-12-26 | só ios: Tela `identidade-e-familia/PerfilAdulto` falta em ios | — | C01: a DIV-2193 só acrescentou ao protótipo o estado senhaTrocada do próprio perfil, e os estados deste cenário não mudaram; C02: a DIV-2193 só acrescentou ao protótipo o estado senhaTrocada do próprio perfil, e os estados deste cenário não mudaram | E7 |
| V10 | 2026-12-26 | Tela `identidade-e-familia/PerfilAdulto` 28a209a2→4274ed08 | — | C01: a r37 do 01 só acrescentou ao protótipo os estados da reautenticação com a senha atual, e os estados deste cenário não mudaram; C02: a r37 do 01 só acrescentou ao protótipo os estados da reautenticação com a senha atual, e os estados deste cenário não mudaram | E8 |
| V11 | 2026-12-26 | Tela `identidade-e-familia/PerfilAdulto` 28a209a2→4274ed08 | — | C01: a DIV-2194 (7bcce1058f) só acrescentou ao protótipo a reautenticação de Excluir conta, com senha ou Google, e o aviso de recusa, e os estados de Sair da conta não mudaram; C02: a DIV-2194 (7bcce1058f) só acrescentou ao protótipo a reautenticação de Excluir conta, com senha ou Google, e o aviso de recusa, e os estados de Sair da conta não mudaram | E10 |
| V12 | 2027-01-01 | Tela `identidade-e-familia/PerfilAdulto` 4274ed08→7451d71a | — | C01: no protótipo só o menu mudou (DEC-2750), e o resto da tela é igual em todos os estados e tamanhos; C02: no protótipo só o menu mudou (DEC-2750), e o resto da tela é igual em todos os estados e tamanhos | E10 |

## 5. Critérios retirados

Cenários removidos da história. A linha sai da tabela 1 e fica aqui com a última prova.

| Critério retirado | Retirado em | Rodada | Última execução | Resultado |
|---|---|---|---|---|

## 6. Desvios e observações

Nenhum.
