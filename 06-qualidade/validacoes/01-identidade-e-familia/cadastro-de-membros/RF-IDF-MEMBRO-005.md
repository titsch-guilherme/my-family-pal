---
id: VAL-RF-IDF-MEMBRO-005
status: rascunho
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia/capacidades/cadastro-de-membros/historias-de-usuario]
afeta: [servico-identidade-familia, app-android, app-ios, web-app]
rf: RF-IDF-MEMBRO-005
status_teste: automatizado   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2027-01-01
---

# Validação — RF-IDF-MEMBRO-005 Uso do app pelo dependente com conta vinculada

Requisito: [RF-IDF-MEMBRO-005](../../../../01-requisitos-funcionais/01-identidade-e-familia/capacidades/cadastro-de-membros/historias-de-usuario/README.md#rf-idf-membro-005--uso-do-app-pelo-dependente-com-conta-vinculada-decidido-em-2026-12-07-pq-026-revisto-em-2026-12-08) · capacidade `cadastro-de-membros` · matriz: [RF-IDF-MEMBRO-005](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-IDF-MEMBRO-005` | `c2564eafd1b2f343` | E7 |
| Cenário | `O que o dependente vê` | `3aca25b1f4f1767b` | E2 |
| Cenário | `O que o dependente faz` | `a426222dbf597999` | E2 |
| Cenário | `Responsável e dependente alteram o mesmo dado` | `028937ec5ef57bef` | E2 |
| Cenário | `Dependente não altera dados de outros membros` | `e953039f52717918` | E2 |
| RN | `RN-IDF-MEMBRO-006` | `50658fc60dde69a1` | E2 |
| RN | `RN-IDF-MEMBRO-007` | `41f18b351d826e3b` | E2 |
| Tela | `identidade-e-familia/InicioDependente` | `3a402abcbc99f506` | E7 |
| Componente | `Avatar` | `6401c9f0d21fa338` | E2 |
| Componente | `Badge` | `ee6d5a9ea892e214` | E2 |
| Componente | `Button` | `14619664fcc3d575` | E2 |
| Componente | `Card` | `45548f5420e11dbb` | E7 |
| Componente | `EmptyState` | `e81b481a75b072a7` | E2 |
| Componente | `IconButton` | `9f61e15a74322502` | E2 |
| Componente | `ListItem` | `e28783b7588ad6d2` | E2 |
| Componente | `NavigationRail` | `6018bfc482d1154d` | E5 |
| Componente | `Skeleton` | `8c231d77db883013` | E7 |
| Componente | `TabBar` | `09a5d97222cbf08e` | E2 |
| Componente | `TopBar` | `b587f4f3dccd38b7` | E2 |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-IDF-MEMBRO-005` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 O que o dependente vê | id-fam | unidade (handlers + DynamoDB em memória) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-idf-membro-005.test.ts` | Local (Vitest) | E5 | passou |
| C01 O que o dependente vê | and | unidade (ViewModel, Robolectric Compose ou JVM) | `codigo/apps/app-android/feature/family/src/test/kotlin/com/myfamilypal/feature/family/FamilyRulesScenariosTest.kt` | Local (JVM, Gradle) | E5 | passou |
| C01 O que o dependente vê | ios | unidade (modelo + gateway em memória) | `codigo/apps/app-ios/Packages/Features/Family/Tests/MFPFeatureFamilyTests/FamilyScenarioTests.swift` | Local (swift test, macOS) | E7 | passou |
| C01 O que o dependente vê | ios | mockado (tela com ViewInspector) | `codigo/apps/app-ios/Packages/Features/Family/Tests/MFPFeatureFamilyTests/FamilyCaseFlowTests.swift` | Local (swift test, macOS) | E7 | passou |
| C01 O que o dependente vê | web | mockado (tela com gateway falso) | `codigo/apps/web-app/modules/home/tests/inicio-do-dependente.test.tsx` | Local (Vitest) | E8 | passou |
| C01 O que o dependente vê | web | E2E caixa preta (Playwright, contra dev) | `codigo/e2e-web/journeys/01-identidade-e-familia/05-dependente-com-conta.spec.mjs` | dev | E9 | passou |
| C02 O que o dependente faz | id-fam | unidade (handlers + DynamoDB em memória) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-idf-membro-005.test.ts` | Local (Vitest) | E5 | passou |
| C02 O que o dependente faz | and | unidade (ViewModel, Robolectric Compose ou JVM) | `codigo/apps/app-android/feature/family/src/test/kotlin/com/myfamilypal/feature/family/FamilyRulesScenariosTest.kt` | Local (JVM, Gradle) | E5 | passou |
| C02 O que o dependente faz | ios | unidade (modelo + gateway em memória) | `codigo/apps/app-ios/Packages/Features/Family/Tests/MFPFeatureFamilyTests/FamilyScenarioTests.swift` | Local (swift test, macOS) | E7 | passou |
| C02 O que o dependente faz | web | mockado (tela com gateway falso) | `codigo/apps/web-app/modules/home/tests/inicio-do-dependente.test.tsx` | Local (Vitest) | E8 | passou |
| C02 O que o dependente faz | web | E2E caixa preta (Playwright, contra dev) | `codigo/e2e-web/journeys/01-identidade-e-familia/05-dependente-com-conta.spec.mjs` | dev | E9 | passou |
| C03 Responsável e dependente alteram o mesmo dado | id-fam | unidade (handlers + DynamoDB em memória) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-idf-membro-005.test.ts` | Local (Vitest) | E5 | passou |
| C03 Responsável e dependente alteram o mesmo dado | and | unidade (ViewModel, Robolectric Compose ou JVM) | `codigo/apps/app-android/feature/family/src/test/kotlin/com/myfamilypal/feature/family/FamilyRulesScenariosTest.kt` | Local (JVM, Gradle) | E5 | passou |
| C03 Responsável e dependente alteram o mesmo dado | ios | unidade (modelo + gateway em memória) | `codigo/apps/app-ios/Packages/Features/Family/Tests/MFPFeatureFamilyTests/FamilyScenarioTests.swift` | Local (swift test, macOS) | E7 | passou |
| C03 Responsável e dependente alteram o mesmo dado | web | E2E caixa preta (Playwright, contra dev) | `codigo/e2e-web/journeys/01-identidade-e-familia/05-dependente-com-conta.spec.mjs` | dev | E9 | passou |
| C04 Dependente não altera dados de outros membros | id-fam | unidade (handlers + DynamoDB em memória) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-idf-membro-005.test.ts` | Local (Vitest) | E5 | passou |
| C04 Dependente não altera dados de outros membros | and | unidade (ViewModel, Robolectric Compose ou JVM) | `codigo/apps/app-android/feature/family/src/test/kotlin/com/myfamilypal/feature/family/FamilyRulesScenariosTest.kt` | Local (JVM, Gradle) | E5 | passou |
| C04 Dependente não altera dados de outros membros | ios | unidade (modelo + gateway em memória) | `codigo/apps/app-ios/Packages/Features/Family/Tests/MFPFeatureFamilyTests/FamilyScenarioTests.swift` | Local (swift test, macOS) | E7 | passou |
| C04 Dependente não altera dados de outros membros | web | mockado (tela com gateway falso) | `codigo/apps/web-app/modules/home/tests/inicio-do-dependente.test.tsx` | Local (Vitest) | E8 | passou |
| C04 Dependente não altera dados de outros membros | web | E2E caixa preta (Playwright, contra dev) | `codigo/e2e-web/journeys/01-identidade-e-familia/05-dependente-com-conta.spec.mjs` | dev | E9 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-09 | `a75d4f4` | Local macOS: Vitest (serviço, web-app), Gradle JVM (Android), swift test (iOS) | passou | branch `claude/project-thread-c521po`; ainda sem CI nem PR |
| E2 | 2026-12-12 | `623c7d32` | Local macOS: Vitest (serviço, web-app, landing-page), Gradle JVM e Roborazzi (Android), swift test e snapshots (iOS), Maestro no emulador Android e no simulador iOS | passou | PR titsch-guilherme/my-family-pal#26 (branch `claude/project-thread-mt46xf`); anexos em `06-qualidade/auditorias-de-desenvolvimento/01-identidade-e-familia/_local/`. Suítes: serviço 92+41, web-app 16+67+48+28, landing 160, Android 264 JVM + 22 Maestro, iOS 22+72+20 + 15 snapshots + 22 Maestro; todas passaram. |
| E3 | 2026-12-13 | `94167b3e` | Local macOS: Vitest (serviço, web-app), Gradle JVM (Android), swift test (iOS) | passou | PR titsch-guilherme/my-family-pal#73 (branch `claude/project-thread-llpxgm`, DIV-015, DEC-059); serviço 94 command-side + 42 query-side, web-app todos os módulos (family 87, goals 59), Android `testDebugUnitTest` de todos os módulos, iOS Family 87 e Goals 66; nenhum falhou. Maestro e snapshots não reexecutados nesta rodada (sem emulador ligado) |
| E4 | 2026-12-13 | `279e4141` | Local macOS: Vitest (serviço command-side 94 e query-side 44; web-app family 121, account 17, shell 65, ui-web 49), Gradle JVM e Roborazzi (Android), swift test (iOS core 57, family 116, account 23) e snapshots (106); capturas do módulo refeitas no web, Android e iOS | passou | PR titsch-guilherme/my-family-pal#94 |
| E5 | 2026-12-17 | `f9d5452ae` | Local macOS: Vitest, swift test e JVM (Gradle) | passou | PR titsch-guilherme/my-family-pal#256; suítes inteiras de and, id-fam, ios, depois da mudança do Sheet e do ActionDock |
| E6 | 2026-12-17 | `1b6c0ce78` | Local macOS: swift test (iOS) | passou | PR titsch-guilherme/my-family-pal#281; iOS família 213. Cada caso somado aqui foi visto falhar com a regra quebrada no app |
| E7 | 2026-12-17 | `2d8cd1182` | Local macOS: swift test e capturas no simulador (iOS) | passou | PR titsch-guilherme/my-family-pal#281; iOS: família 213, conta 30 e 115 capturas (código de `edd68f184`, igual) |
| E8 | 2026-12-23 | `3348046bc` | Local macOS: Vitest e capturas (web-app) | passou | PR 616; web-app: home 160, family 189, shell 135, account 22, web-auth 20, ui-web 114 e teclado 16; 10 capturas da InicioDependente, de 97,2% a 99,6% de aderência. Repetido em 2026-12-24 em `a89e48e29`, com a `main` de `9242fb721`: home 173, family 198, shell 150, account 24, web-auth 20 e ui-web 125, sem falha; as mesmas capturas, de 97,3% a 99,6%. Repetido na revisão do PR em `b33e6d9a0`, no Linux: home 175, family 198, shell 150, account 24, web-auth 20, ui-web 125 e teclado 16, sem falha; as mesmas capturas, de 97,2% a 99,6% |
| E9 | 2026-12-25 | `458053c35` | dev | passou | PR titsch-guilherme/my-family-pal#660; jornada web 01/05 no app publicado (`9a7054ab6`), três passadas. Repetido na revisão do PR em `9fb0837cb`, com a procura de "Sair da família" e "Remover" no perfil da dependente: passou |

## 3. RNF verificados junto

| RNF | Como foi verificado | Execução | Resultado |
|---|---|---|---|

## 4. Revalidações

Uma linha por rodada, escrita pelo `validacao.py revalidar` (`V1` = validação inicial).

| Rodada | Data | Artefatos alterados | Critérios reexecutados | Sem impacto (motivo) | Execução |
|---|---|---|---|---|---|
| V1 | 2026-12-11 | validação inicial | C01, C02, C03, C04 | — | E2 |
| V2 | 2026-12-13 | Tela `identidade-e-familia/InicioDependente` 7cd4a63a→cc8e848b; Componente `NavigationRail` 1ef68b25→4feab192 | C01, C02, C03, C04 | — | E3 |
| V3 | 2026-12-13 | Tela `identidade-e-familia/InicioDependente` cc8e848b→775ed4c2 | C01, C02, C03, C04 | — | E4 |
| V4 | 2026-12-16 | Componente `ActionDock` 8b6041c4→d67f7589 | C01, C02, C03, C04 | — | E5 |
| V5 | 2026-12-17 | só ios: Componente `NavigationRail` 4feab192→6018bfc4 | C01, C02, C03, C04 | — | E7 |
| V6 | 2026-12-23 | só web: Tela `identidade-e-familia/InicioDependente` 775ed4c2→fcd3d324; Componente `Card` b0220584→45548f54; Componente `NavigationRail` falta em and; Componente `Skeleton` novo; Componente `ActionDock` retirado; Componente `Banner` retirado; Componente `Field` retirado; Componente `Snackbar` retirado | C01, C02, C04 | C03: só E2E no web, jornada depois do deploy | E8 |
| V7 | 2026-12-24 | só and: RF `RF-IDF-MEMBRO-005` falta em and, ios; Tela `identidade-e-familia/InicioDependente` falta em and, ios; Componente `Card` falta em and, ios; Componente `NavigationRail` falta em and; Componente `Skeleton` falta em and, ios | — | C01: cenários e regras iguais. A r31 só inclui o web e redesenha InicioDependente, tela que o app ainda não tem (DEC-020), e a prova do app é de regra, sem desenho; C02: cenários e regras iguais. A r31 só inclui o web e redesenha InicioDependente, tela que o app ainda não tem (DEC-020), e a prova do app é de regra, sem desenho; C03: cenários e regras iguais. A r31 só inclui o web e redesenha InicioDependente, tela que o app ainda não tem (DEC-020), e a prova do app é de regra, sem desenho; C04: cenários e regras iguais. A r31 só inclui o web e redesenha InicioDependente, tela que o app ainda não tem (DEC-020), e a prova do app é de regra, sem desenho | E5 |
| V8 | 2026-12-24 | só ios: RF `RF-IDF-MEMBRO-005` falta em ios; Tela `identidade-e-familia/InicioDependente` falta em ios; Componente `Card` falta em ios; Componente `Skeleton` falta em ios | — | C01: cenários e regras iguais. A r31 só inclui o web e redesenha InicioDependente, tela que o app ainda não tem (DEC-020), e a prova do app é de regra, sem desenho; C02: cenários e regras iguais. A r31 só inclui o web e redesenha InicioDependente, tela que o app ainda não tem (DEC-020), e a prova do app é de regra, sem desenho; C03: cenários e regras iguais. A r31 só inclui o web e redesenha InicioDependente, tela que o app ainda não tem (DEC-020), e a prova do app é de regra, sem desenho; C04: cenários e regras iguais. A r31 só inclui o web e redesenha InicioDependente, tela que o app ainda não tem (DEC-020), e a prova do app é de regra, sem desenho | E7 |
| V9 | 2027-01-01 | Tela `identidade-e-familia/InicioDependente` fcd3d324→3a402abc | — | C01: no protótipo só o menu mudou (DEC-2750), com Família em "Mais" no rail e na barra, e o resto do início do dependente é igual em todos os estados e tamanhos; C02: no protótipo só o menu mudou (DEC-2750), com Família em "Mais" no rail e na barra, e o resto do início do dependente é igual em todos os estados e tamanhos; C03: no protótipo só o menu mudou (DEC-2750), com Família em "Mais" no rail e na barra, e o resto do início do dependente é igual em todos os estados e tamanhos; C04: no protótipo só o menu mudou (DEC-2750), com Família em "Mais" no rail e na barra, e o resto do início do dependente é igual em todos os estados e tamanhos | E7 |

## 5. Critérios retirados

Cenários removidos da história. A linha sai da tabela 1 e fica aqui com a última prova.

| Critério retirado | Retirado em | Rodada | Última execução | Resultado |
|---|---|---|---|---|

## 6. Desvios e observações

- **C01 no iOS (2026-12-17):** o teste da família prova só a tela Família (vê os nomes, abre só o próprio perfil). O cardápio, as metas, os treinos e o progresso têm prova nos testes dos módulos deles: `RF-ALI-DIARIO-011` C03, `RF-ALI-MACRO-002` C03, `RF-SAU-PROGRESSO-006` C02 e C03 e `RF-SAU-TREINO-003` C04.
- **Web (2026-12-24, r31, DEC-1340):** o Início da dependente entrou no web. Android e iPhone ainda não têm a tela (DEC-020): a revalidação deles nesta rodada foi por justificativa, porque os cenários e as regras não mudaram. Quando a tela entrar neles, ela precisa de prova própria.
- **C03 no web, lado de quem é responsável (2026-12-24, DIV-1340):** a tela Meta nutricional da dependente passou a mostrar "Última alteração" com quem alterou e quando; `codigo/apps/web-app/modules/foods/tests/rf-ali-macro.test.tsx` cobre a tela. A jornada web 01/05 prova o critério de ponta a ponta em dev (E9).
