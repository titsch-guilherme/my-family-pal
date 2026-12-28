---
id: VAL-RF-ALI-CARDAPIO-009
status: rascunho
deriva_de: [01-requisitos-funcionais/02-alimentacao/capacidades/cardapio-semanal/historias-de-usuario]
afeta: []
rf: RF-ALI-CARDAPIO-009
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-25
---

# Validação — RF-ALI-CARDAPIO-009 Avisos quando não é possível atender as metas

Requisito: [RF-ALI-CARDAPIO-009](../../../../01-requisitos-funcionais/02-alimentacao/capacidades/cardapio-semanal/historias-de-usuario/README.md#rf-ali-cardapio-009--avisos-quando-não-é-possível-atender-as-metas) · capacidade `cardapio-semanal` · matriz: [RF-ALI-CARDAPIO-009](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-ALI-CARDAPIO-009` | `1cccc628773ee593` | — |
| Cenário | `Cobertura baixa` | `78aa8060b80814f3` | — |
| Cenário | `Ninguém tem meta` | `6bf3d85df0961b72` | — |
| Cenário | `Poucas receitas` | `7df24c88f31e5aff` | — |
| RN | `RN-ALI-CARDAPIO-006` | `d6389a6006fc0a1b` | — |
| RN | `RN-ALI-CARDAPIO-007` | `1151cfc2273bfcf4` | — |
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

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-ALI-CARDAPIO-009` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Cobertura baixa | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-cardapio-009.test.ts` | Local (Vitest) | E1 | passou |
| C01 Cobertura baixa | and | unidade | `codigo/apps/app-android/feature/menu/src/test/kotlin/com/myfamilypal/feature/menu/RfAliCardapio009Test.kt` | Local (JVM, Gradle) | E4 | passou |
| C01 Cobertura baixa | ios | unidade | `codigo/apps/app-ios/Packages/Core/Tests/MFPNavigationTests/AppRouterTests.swift` | Local (swift test, macOS) | E1 | passou |
| C01 Cobertura baixa | web | unidade | `codigo/apps/web-app/modules/menu/tests/rf-ali-cardapio-009.test.tsx` | Local (Vitest) | E1 | passou |
| C02 Ninguém tem meta | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-cardapio-009.test.ts` | Local (Vitest) | E1 | passou |
| C02 Ninguém tem meta | and | unidade | `codigo/apps/app-android/feature/menu/src/test/kotlin/com/myfamilypal/feature/menu/RfAliCardapio009Test.kt` | Local (JVM, Gradle) | E4 | passou |
| C02 Ninguém tem meta | ios | unidade | `codigo/apps/app-ios/Packages/Features/Menu/Tests/MFPFeatureMenuTests/RfAliCardapio009Tests.swift` | Local (swift test, macOS) | E2 | passou |
| C02 Ninguém tem meta | web | unidade | `codigo/apps/web-app/modules/menu/tests/rf-ali-cardapio-009.test.tsx` | Local (Vitest) | E1 | passou |
| C03 Poucas receitas | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-cardapio-009.test.ts` | Local (Vitest) | E1 | passou |
| C03 Poucas receitas | and | unidade | `codigo/apps/app-android/feature/menu/src/test/kotlin/com/myfamilypal/feature/menu/RfAliCardapio009Test.kt` | Local (JVM, Gradle) | E4 | passou |
| C03 Poucas receitas | ios | unidade | `codigo/apps/app-ios/Packages/Features/Menu/Tests/MFPFeatureMenuTests/RfAliCardapio009Tests.swift` | Local (swift test, macOS) | E2 | passou |
| C03 Poucas receitas | web | unidade | `codigo/apps/web-app/modules/menu/tests/rf-ali-cardapio-009.test.tsx` | Local (Vitest) | E1 | passou |
| C04 Vários avisos viram um | ali | N/A | N/A — a pilha é só da tela; o serviço devolve todos os avisos | — | — | — |
| C04 Vários avisos viram um | and | unidade | `codigo/apps/app-android/feature/menu/src/test/kotlin/com/myfamilypal/feature/menu/RfAliCardapio009Test.kt` | Local (JVM, Gradle) | E5 | passou |
| C04 Vários avisos viram um | ios | unidade | `codigo/apps/app-ios/Packages/Features/Menu/Tests/MFPFeatureMenuTests/RfAliCardapio009Tests.swift` | Local (swift test, macOS) | E6 | passou |
| C04 Vários avisos viram um | web | unidade | `codigo/apps/web-app/modules/menu/tests/rf-ali-cardapio-009.test.tsx` | Local (Vitest) | E3 | passou |
| C05 Dispensar um aviso | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-cardapio-009.test.ts` | Local (Vitest) | E3 | passou |
| C05 Dispensar um aviso | and | unidade | `codigo/apps/app-android/feature/menu/src/test/kotlin/com/myfamilypal/feature/menu/RfAliCardapio009Test.kt` | Local (JVM, Gradle) | E4 | passou |
| C05 Dispensar um aviso | and | unidade | `codigo/apps/app-android/feature/menu/src/test/kotlin/com/myfamilypal/feature/menu/HttpMenuGatewayTest.kt` | Local (JVM, Gradle) | E4 | passou |
| C05 Dispensar um aviso | ios | unidade | `codigo/apps/app-ios/Packages/Features/Menu/Tests/MFPFeatureMenuTests/RfAliCardapio009Tests.swift` | Local (swift test, macOS) | E6 | passou |
| C05 Dispensar um aviso | web | unidade | `codigo/apps/web-app/modules/menu/tests/rf-ali-cardapio-009.test.tsx` | Local (Vitest) | E3 | passou |
| C06 O aviso dispensado volta quando o cardápio muda | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-cardapio-009.test.ts` | Local (Vitest) | E3 | passou |
| C06 O aviso dispensado volta quando o cardápio muda | and | unidade | `codigo/apps/app-android/feature/menu/src/test/kotlin/com/myfamilypal/feature/menu/RfAliCardapio009Test.kt` | Local (JVM, Gradle) | E4 | passou |
| C06 O aviso dispensado volta quando o cardápio muda | ios | unidade | `codigo/apps/app-ios/Packages/Features/Menu/Tests/MFPFeatureMenuTests/RfAliCardapio009Tests.swift` | Local (swift test, macOS) | E6 | passou |
| C06 O aviso dispensado volta quando o cardápio muda | web | unidade | `codigo/apps/web-app/modules/menu/tests/rf-ali-cardapio-009.test.tsx` | Local (Vitest) | E3 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-13 | `5ce50c16` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#67; anexos em `06-qualidade/auditorias-de-desenvolvimento/02-alimentacao/_local/` |
| E2 | 2026-12-13 | `f9f47d5f` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#67; anexos em `06-qualidade/auditorias-de-desenvolvimento/02-alimentacao/_local/` |
| E3 | 2026-12-24 | `6eb03454` | Local (Vitest) | passou | branch `claude/project-thread-l8lig3` (PR do Fechar dos avisos); `servico-alimentacao` e módulo `menu` do web-app |
| E4 | 2026-12-25 | `7a7fce277` | Nuvem (JVM, Gradle) | passou | PR do Cardápio no Android (branch `claude/project-thread-i6zw6f`); suíte `app-android/unit-jvm` do 02: 2.578 testes, nenhuma falha; pilha de avisos, "Fechar aviso" e a volta dele |
| E5 | 2026-12-27 | `3eab62add` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#942; Android unit-jvm do 02: 3642 testes, nenhuma falha |
| E6 | 2026-12-27 | `d9223c8d0` | Local (swift test, macOS) | passou | PR titsch-guilherme/my-family-pal#913; pacote do cardápio no iPhone: 118 testes, nenhuma falha; pilha de avisos, "Fechar aviso" e a volta dele |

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

- Captura `ios-cardapio-avisos-large-nativo.png` (`e40f1be03`): 95,07% do protótipo medida no Mac, a nota que vale, e 94,99% medida na nuvem. A imagem é a mesma nas duas: muda o navegador que desenha o protótipo, e com ele o contorno das letras (PR titsch-guilherme/my-family-pal#913).
