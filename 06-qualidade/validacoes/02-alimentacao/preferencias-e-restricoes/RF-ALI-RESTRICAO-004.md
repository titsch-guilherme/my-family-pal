---
id: VAL-RF-ALI-RESTRICAO-004
status: rascunho
deriva_de: [01-requisitos-funcionais/02-alimentacao/capacidades/preferencias-e-restricoes/historias-de-usuario]
afeta: [, app-android]
rf: RF-ALI-RESTRICAO-004
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-31
---

# Validação — RF-ALI-RESTRICAO-004 Cardápio respeita as restrições de quem come

Requisito: [RF-ALI-RESTRICAO-004](../../../../01-requisitos-funcionais/02-alimentacao/capacidades/preferencias-e-restricoes/historias-de-usuario/README.md#rf-ali-restricao-004--cardápio-respeita-as-restrições-de-quem-come) · capacidade `preferencias-e-restricoes` · matriz: [RF-ALI-RESTRICAO-004](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-ALI-RESTRICAO-004` | `7750a392223a7656` | — |
| Cenário | `Receita com alérgeno fica de fora` | `a28469371f2917ac` | — |
| Cenário | `Dieta de um membro` | `be2fb4b9e2ead150` | — |
| Cenário | `Poucas receitas compatíveis` | `787f33ca957d9d0d` | — |
| Cenário | `Troca manual de receita` | `d0bc066e5b2038b2` | — |
| RN | `RN-ALI-RESTRICAO-004` | `a3ac75127e827f05` | — |
| RN | `RN-ALI-RESTRICAO-005` | `cab1be7c239b0a6e` | — |
| Contrato | `codigo/contratos/nutrition/commands/GenerateWeeklyMenu.v1.json` | `ba89d172a80a8619` | — |
| Tela | `alimentacao/Cardapio` | `bf4d544a18ee9da0` | — |
| Componente | `ActionDock` | `8b6041c420c15255` | — |
| Componente | `Avatar` | `6401c9f0d21fa338` | — |
| Componente | `Badge` | `ee6d5a9ea892e214` | — |
| Componente | `Banner` | `ccded58ba9b878c6` | — |
| Componente | `Button` | `14619664fcc3d575` | — |
| Componente | `Card` | `b02205848c0fef54` | — |
| Componente | `Checkbox` | `ea5728feccf3b51b` | — |
| Componente | `Chip` | `e8dd6477845bc4e8` | — |
| Componente | `EmptyState` | `e81b481a75b072a7` | — |
| Componente | `Field` | `d52ff7b13a7cc200` | — |
| Componente | `IconButton` | `9f61e15a74322502` | — |
| Componente | `ListItem` | `e28783b7588ad6d2` | — |
| Componente | `MealCard` | `9641d3c1801d0c47` | — |
| Componente | `NavigationRail` | `4feab1921408b8f9` | — |
| Componente | `ProgressBar` | `0eee6fe36a1ffd6d` | — |
| Componente | `SegmentedControl` | `7abe6fd2d73d2460` | — |
| Componente | `Sheet` | `d93df14393e5f570` | — |
| Componente | `Snackbar` | `40edabe787a2d1cc` | — |
| Componente | `TabBar` | `09a5d97222cbf08e` | — |
| Componente | `TopBar` | `b587f4f3dccd38b7` | — |
| Fluxo | `alimentacao/02-planejar-a-semana` | `16f825fa588a75da` | — |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-ALI-RESTRICAO-004` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Receita com alérgeno fica de fora | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-restricao-004.test.ts` | Local (Vitest) | E1 | passou |
| C01 Receita com alérgeno fica de fora | and | — | N/A — regra do serviço, testada no servico-alimentacao (DEC-117) | — | — | — |
| C01 Receita com alérgeno fica de fora | and | E2E caixa preta (Maestro, contra dev) | `codigo/e2e-mobile/flows/02-alimentacao/06-cardapio-da-semana.yaml` | dev | E12 | passou |
| C01 Receita com alérgeno fica de fora | ios | — | N/A — regra do serviço, testada no servico-alimentacao (DEC-117) | — | — | — |
| C01 Receita com alérgeno fica de fora | web | — | N/A — regra do serviço, testada no servico-alimentacao (DEC-117) | — | — | — |
| C02 Dieta de um membro | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-restricao-004.test.ts` | Local (Vitest) | E1 | passou |
| C02 Dieta de um membro | and | unidade | `codigo/apps/app-android/feature/menu/src/test/kotlin/com/myfamilypal/feature/menu/RfAliRestricao004Test.kt` | Local (JVM, Gradle, nuvem) | E11 | passou |
| C02 Dieta de um membro | and | E2E caixa preta (Maestro, contra dev) | `codigo/e2e-mobile/flows/02-alimentacao/06-cardapio-da-semana.yaml` | dev | E12 | passou |
| C02 Dieta de um membro | ios | unidade | `codigo/apps/app-ios/Packages/Features/Menu/Tests/MFPFeatureMenuTests/RfAliRestricao004Tests.swift` | Local (swift test, macOS) | E4 | passou |
| C02 Dieta de um membro | web | unidade | `codigo/apps/web-app/modules/menu/tests/rf-ali-restricao-004.test.tsx` | Local (Vitest) | E3 | passou |
| C03 Poucas receitas compatíveis | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-restricao-004.test.ts` | Local (Vitest) | E1 | passou |
| C03 Poucas receitas compatíveis | and | unidade | `codigo/apps/app-android/feature/menu/src/test/kotlin/com/myfamilypal/feature/menu/RfAliRestricao004Test.kt` | Local (JVM, Gradle, nuvem) | E11 | passou |
| C03 Poucas receitas compatíveis | and | E2E caixa preta (Maestro, contra dev) | `codigo/e2e-mobile/flows/02-alimentacao/06-cardapio-da-semana.yaml` | dev | E12 | passou |
| C03 Poucas receitas compatíveis | ios | unidade | `codigo/apps/app-ios/Packages/Features/Menu/Tests/MFPFeatureMenuTests/RfAliRestricao004Tests.swift` | Local (swift test, macOS) | E4 | passou |
| C03 Poucas receitas compatíveis | web | unidade | `codigo/apps/web-app/modules/menu/tests/rf-ali-restricao-004.test.tsx` | Local (Vitest) | E3 | passou |
| C04 Troca manual de receita | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-restricao-004.test.ts` | Local (Vitest) | E1 | passou |
| C04 Troca manual de receita | and | unidade | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/RfAliCardapio021Test.kt` | Local (JVM, Gradle, nuvem) | E11 | passou |
| C04 Troca manual de receita | and | E2E caixa preta (Maestro, contra dev) | `codigo/e2e-mobile/flows/02-alimentacao/06-cardapio-da-semana.yaml` | dev | E12 | passou |
| C04 Troca manual de receita | ios | unidade | `codigo/apps/app-ios/Packages/Features/Menu/Tests/MFPFeatureMenuTests/RfAliRestricao004Tests.swift` | Local (swift test, macOS) | E4 | passou |
| C04 Troca manual de receita | web | unidade | `codigo/apps/web-app/modules/foods/tests/rf-ali-cardapio-021.test.tsx` | Local (Vitest) | E8 | passou |
| C05 Restrições de alguém não lidas na página da refeição | and | unidade | `codigo/apps/app-android/feature/menu/src/test/kotlin/com/myfamilypal/feature/menu/RfAliRestricao004Test.kt` | Local (JVM, Gradle, nuvem) | E11 | passou |
| C05 Restrições de alguém não lidas na página da refeição | ios | unidade | `codigo/apps/app-ios/Packages/Features/Menu/Tests/MFPFeatureMenuTests/RfAliRestricao004Tests.swift` | Local (swift test, macOS) | E9 | passou |
| C06 Trocar a receita sem ler as restrições de alguém | and | unidade | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/RfAliCardapio021Test.kt` | Local (JVM, Gradle, nuvem) | E11 | passou |
| C06 Trocar a receita sem ler as restrições de alguém | ios | unidade | `codigo/apps/app-ios/Packages/Features/Menu/Tests/MFPFeatureMenuTests/RfAliRestricao004Tests.swift` | Local (swift test, macOS) | E9 | passou |
| C05 Restrições de alguém não lidas na página da refeição | web | unidade | `codigo/apps/web-app/modules/menu/tests/rf-ali-restricao-004.test.tsx` | Local (Vitest) | E3 | passou |
| C06 Trocar a receita sem ler as restrições de alguém | web | unidade | `codigo/apps/web-app/modules/foods/tests/rf-ali-cardapio-021.test.tsx` | Local (Vitest) | E8 | passou |
| C05 Restrições de alguém não lidas na página da refeição | web | screenshot (Chromium) | `06-qualidade/auditorias-de-desenvolvimento/02-alimentacao/roteiro-de-captura.json` | Local (Chromium) | E3 | passou |
| C05 Restrições de alguém não lidas na página da refeição | ali | — | N/A — cenário só de tela: a tabela de casos do RF o dá aos três apps | — | — | — |
| C06 Trocar a receita sem ler as restrições de alguém | web | screenshot (Chromium) | `06-qualidade/auditorias-de-desenvolvimento/02-alimentacao/roteiro-de-captura.json` | Local (Chromium) | E3 | passou |
| C06 Trocar a receita sem ler as restrições de alguém | ali | — | N/A — cenário só de tela: a tabela de casos do RF o dá aos três apps | — | — | — |
| C07 Trocar sem ler a lista de membros | and | unidade | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/RfAliCardapio021Test.kt` | Local (JVM, Gradle, nuvem) | E11 | passou |
| C07 Trocar sem ler a lista de membros | and | screenshot (Roborazzi) | `06-qualidade/auditorias-de-desenvolvimento/02-alimentacao/roteiro-de-captura.json` | Local (JVM, Gradle, nuvem) | E11 | passou |
| C07 Trocar sem ler a lista de membros | ios | unidade | `codigo/apps/app-ios/Packages/Features/Menu/Tests/MFPFeatureMenuTests/RfAliRestricao004Tests.swift` | Local (swift test, macOS) | E9 | passou |
| C07 Trocar sem ler a lista de membros | web | unidade | `codigo/apps/web-app/modules/foods/tests/rf-ali-cardapio-021.test.tsx` | Local (Vitest) | E8 | passou |
| C07 Trocar sem ler a lista de membros | ali | — | N/A — cenário só de tela: a tabela de casos do RF o dá aos três apps | — | — | — |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-13 | `5ce50c16` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#67; anexos em `06-qualidade/auditorias-de-desenvolvimento/02-alimentacao/_local/` |
| E2 | 2026-12-13 | `f9f47d5f` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#67; anexos em `06-qualidade/auditorias-de-desenvolvimento/02-alimentacao/_local/` |
| E3 | 2026-12-31 | `8d71f5478f` | Local (Vitest e Chromium, nuvem) | passou | [PR 1096](https://github.com/titsch-guilherme/my-family-pal/pull/1096); web-app: menu 216, sem falha; capturas `cardapio-refeicao-nao-lida` e `cardapio-trocar-nao-lida` acima de 95% (r37) |
| E4 | 2026-12-31 | `339b12f8cc` | Local (swift test, macOS) | passou | PR titsch-guilherme/my-family-pal#1101; com as restrições de alguém não lidas, a troca lê de novo a pessoa e a lista antes de perguntar, e o passo a passo não nomeia ninguém (DIV-2582); pacote `Menu` do app-ios 210 de 210 |
| E5 | 2026-12-31 | `339b12f8cc` | dev (Maestro, simulador iPhone 18 Pro Max, iOS 27.2) | passou | PR titsch-guilherme/my-family-pal#1101; jornada 02/06 passou inteira |
| E6 | 2026-12-31 | `3e432f0549` | Local (Gradle, JDK 25, nuvem) | passou | PR titsch-guilherme/my-family-pal#1114; suíte do Android inteira, sem falha; telas novas da r37 (ALI-P-68 a 74) no app Android |
| E7 | 2026-12-31 | `3e432f0549` | dev (Maestro, emulador Android) | passou | PR titsch-guilherme/my-family-pal#1114; jornada 02/06 (MMB) passou inteira |
| E8 | 2027-01-01 | `90ab1f90c` | Local (Vitest, nuvem) | passou | [PR 1133](https://github.com/titsch-guilherme/my-family-pal/pull/1133); web-app: foods 397 e menu 227, sem falha |
| E9 | 2026-12-31 | `538c3a8b8b` | Local (swift test, macOS) | passou | PR titsch-guilherme/my-family-pal#1127; pacote `Menu` do app-ios 215 de 215, e capturas `cardapio-refeicao-nao-lida`, `cardapio-trocar-nao-lida` e `cardapio-trocar-sem-lista` (a última com a `DEC-2602`) |
| E10 | 2026-12-31 | `483dabb68c` | dev (Maestro, simulador do iPhone) | passou | PR titsch-guilherme/my-family-pal#1127; jornada 02/06 passou inteira na primeira vez |
| E11 | 2027-01-01 | `a64e3ccf25` | Local (JVM, Gradle, nuvem) | passou | PR do `RF-ALI-CARDAPIO-021` no Android: suíte do app em dev, prod e mock, Lint e `verifyArchitecture` sem falha; capturas das telas em 95% ou mais |
| E12 | 2027-01-01 | `89fa57ef74` | dev | passou | PR titsch-guilherme/my-family-pal#1225; jornada 02/06 do Android no emulador, com o app de dev desse commit |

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
