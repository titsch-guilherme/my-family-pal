---
id: VAL-RF-ALI-CARDAPIO-016
status: rascunho
deriva_de: [01-requisitos-funcionais/02-alimentacao/capacidades/cardapio-semanal/historias-de-usuario]
afeta: [, app-android]
rf: RF-ALI-CARDAPIO-016
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2027-01-02
---

# Validação — RF-ALI-CARDAPIO-016 Montar o cardápio passo a passo

Requisito: [RF-ALI-CARDAPIO-016](../../../../01-requisitos-funcionais/02-alimentacao/capacidades/cardapio-semanal/historias-de-usuario/README.md#rf-ali-cardapio-016--montar-o-cardápio-passo-a-passo) · capacidade `cardapio-semanal` · matriz: [RF-ALI-CARDAPIO-016](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por | Falta revalidar |
|---|---|---|---|---|
| RF | `RF-ALI-CARDAPIO-016` | `ff665f93a94adb6c` | E11 | — |
| Cenário | `Começar pelo passo a passo` | `911c2419ba998ac7` | E1 | — |
| Cenário | `Gerar direto, sem o passo a passo` | `d885c0b683f3b476` | E1 | — |
| Cenário | `Escolher as refeições de um dia` | `096502b94f0f0ebd` | E1 | — |
| Cenário | `Proporções calculadas a cada escolha` | `0c6ebd02f455e08b` | E1 | — |
| Cenário | `Sugestões respeitam as restrições` | `b0ea38ca62c236b7` | E11 | — |
| Cenário | `Repetir em outros dias` | `35bb43f4997ac474` | E1 | — |
| Cenário | `Completar com o app` | `9ecd2cbe5f96a229` | E1 | — |
| Cenário | `Criar o rascunho` | `9b644f3744a5148d` | E1 | — |
| Cenário | `Semana que já tem cardápio` | `5f53f9ca03473607` | E1 | — |
| Cenário | `Deixar uma refeição sem planejar` | `b3992434a7933e50` | E1 | — |
| Cenário | `Parar e continuar depois` | `b5cb80a00b5f590f` | E1 | — |
| Cenário | `Receita excluída enquanto a montagem estava parada` | `ee41eea44fea0b15` | E1 | — |
| Cenário | `Sem permissão` | `bbb64bbf85cad0df` | E1 | — |
| Cenário | `Copiar o jantar de ontem no almoço` | `eaa53ccabef0fc48` | E1 | — |
| Cenário | `Copiar no primeiro dia` | `e85de0fb6aa8a1ea` | E1 | — |
| Cenário | `Copiar o dia inteiro` | `994f4b07266d18f5` | E1 | — |
| Cenário | `Sem dia anterior` | `a6738140ff69728c` | E1 | — |
| RN | `RN-ALI-CARDAPIO-021` | `e9e74ea1f95bcea2` | E11 | — |
| RN | `RN-ALI-CARDAPIO-022` | `a0fa2e6190218a10` | E1 | — |
| RN | `RN-ALI-CARDAPIO-026` | `32114a4051ae4fb9` | E13 | and, ios |
| RN | `RN-ALI-CARDAPIO-027` | `1a061057385c7e5b` | E11 | — |
| Contrato | `codigo/contratos/nutrition/commands/GenerateWeeklyMenu.v1.json` | `de0288b96110a449` | E11 | — |
| Contrato | `codigo/contratos/nutrition/queries/GetWeeklyMenu.v1.json` | `a891ebebae4b38fd` | E11 | — |
| Tela | `alimentacao/AdicionarAlimento` | `d2b144de48dae01b` | E12 | and, ios |
| Tela | `alimentacao/Cardapio` | `7519d96c2a45cc80` | E12 | and, ios |
| Componente | `ActionDock` | `d67f7589857e9fd0` | E1 | — |
| Componente | `Avatar` | `6401c9f0d21fa338` | E1 | — |
| Componente | `Badge` | `ee6d5a9ea892e214` | E1 | — |
| Componente | `Banner` | `ccded58ba9b878c6` | E1 | — |
| Componente | `BannerStack` | `9d22d682b2284825` | E1 | — |
| Componente | `Button` | `14619664fcc3d575` | E1 | — |
| Componente | `Card` | `45548f5420e11dbb` | E1 | — |
| Componente | `Checkbox` | `ea5728feccf3b51b` | E1 | — |
| Componente | `Chip` | `7b4bc821aeb40fc0` | E1 | — |
| Componente | `EmptyState` | `e81b481a75b072a7` | E1 | — |
| Componente | `EnergySummaryCompact` | `b9fbf30b430c0ebe` | E1 | — |
| Componente | `Field` | `d52ff7b13a7cc200` | E1 | — |
| Componente | `FoodItem` | `5f00a26c7b5ea326` | E11 | — |
| Componente | `IconButton` | `9f61e15a74322502` | E1 | — |
| Componente | `ListItem` | `e28783b7588ad6d2` | E1 | — |
| Componente | `MacroSplit` | `86205948271f3231` | E11 | — |
| Componente | `MealCard` | `9641d3c1801d0c47` | E1 | — |
| Componente | `ModuleScene` | `77aaa83ea60dc251` | E1 | — |
| Componente | `NavigationRail` | `6018bfc482d1154d` | E1 | — |
| Componente | `NutritionFacts` | `6f65d6a0fe9b0872` | E11 | — |
| Componente | `ProgressBar` | `0eee6fe36a1ffd6d` | E1 | — |
| Componente | `ScannerFrame` | `b9f5c2dcf93fe1d5` | E11 | — |
| Componente | `SegmentedControl` | `7abe6fd2d73d2460` | E1 | — |
| Componente | `SetupGuide` | `90d8ae17502a4a3c` | E1 | — |
| Componente | `Sheet` | `3bc0c698c67722db` | E1 | — |
| Componente | `Slider` | `6680928fe2752492` | E1 | — |
| Componente | `Snackbar` | `4043294fb5739ed8` | E1 | — |
| Componente | `StepProgress` | `31f512198ce7e7a4` | E1 | — |
| Componente | `TabBar` | `09a5d97222cbf08e` | E1 | — |
| Componente | `TopBar` | `b587f4f3dccd38b7` | E1 | — |
| Fluxo | `alimentacao/02-planejar-a-semana` | `fee2a7d9a80f6abf` | E11 | — |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-ALI-CARDAPIO-016` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Começar pelo passo a passo | ali | N/A | N/A — a entrada da montagem é só da tela | — | — | — |
| C02 Gerar direto, sem o passo a passo | ali | N/A | N/A — o atalho é da tela; a geração direta está no RF-ALI-CARDAPIO-002 | — | — | — |
| C02 Gerar direto, sem o passo a passo | web | unidade | `codigo/apps/web-app/modules/menu/tests/rf-ali-cardapio-016.test.tsx` | Local (Vitest) | E14 | passou |
| C03 Escolher as refeições de um dia | ali | N/A | N/A — escolher e avançar é da tela; o cálculo do dia está nos C04 a C09 | — | — | — |
| C04 Proporções calculadas a cada escolha | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-cardapio-016.test.ts` | Local (Vitest) | E13 | passou |
| C05 Sugestões respeitam as restrições | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-cardapio-016.test.ts` | Local (Vitest) | E13 | passou |
| C06 Repetir em outros dias | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-cardapio-016.test.ts` | Local (Vitest) | E13 | passou |
| C07 Completar com o app | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-cardapio-016.test.ts` | Local (Vitest) | E13 | passou |
| C08 Criar o rascunho | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-cardapio-016.test.ts` | Local (Vitest) | E13 | passou |
| C09 Semana que já tem cardápio | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-cardapio-016.test.ts` | Local (Vitest) | E13 | passou |
| C10 Deixar uma refeição sem planejar | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-cardapio-016.test.ts` | Local (Vitest) | E13 | passou |
| C11 Parar e continuar depois | ali | N/A | N/A — o que ficou pela metade é guardado no aparelho (RN-ALI-CARDAPIO-022) | — | — | — |
| C12 Receita excluída enquanto a montagem estava parada | ali | N/A | N/A — o que ficou pela metade é conferido no aparelho | — | — | — |
| C13 Sem permissão | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-cardapio-016.test.ts` | Local (Vitest) | E13 | passou |
| C14 Copiar o jantar de ontem no almoço | ali | N/A | N/A — copiar é escolher de novo no aparelho; o serviço recebe só as escolhas | — | — | — |
| C15 Copiar no primeiro dia | ali | N/A | N/A — copiar é escolher de novo no aparelho | — | — | — |
| C16 Copiar o dia inteiro | ali | N/A | N/A — copiar é escolher de novo no aparelho | — | — | — |
| C17 Sem dia anterior | ali | N/A | N/A — a oferta de copiar é da tela | — | — | — |
| C01 Começar pelo passo a passo | web | unidade | `codigo/apps/web-app/modules/menu/tests/rf-ali-cardapio-016.test.tsx` | Local (Vitest) | E14 | passou |
| C03 Escolher as refeições de um dia | web | unidade | `codigo/apps/web-app/modules/menu/tests/rf-ali-cardapio-016.test.tsx` | Local (Vitest) | E14 | passou |
| C04 Proporções calculadas a cada escolha | web | unidade | `codigo/apps/web-app/modules/menu/tests/rf-ali-cardapio-016.test.tsx` | Local (Vitest) | E14 | passou |
| C05 Sugestões respeitam as restrições | web | unidade | `codigo/apps/web-app/modules/menu/tests/rf-ali-cardapio-016.test.tsx` | Local (Vitest) | E14 | passou |
| C06 Repetir em outros dias | web | unidade | `codigo/apps/web-app/modules/menu/tests/rf-ali-cardapio-016.test.tsx` | Local (Vitest) | E14 | passou |
| C07 Completar com o app | web | unidade | `codigo/apps/web-app/modules/menu/tests/rf-ali-cardapio-016.test.tsx` | Local (Vitest) | E14 | passou |
| C08 Criar o rascunho | web | unidade | `codigo/apps/web-app/modules/menu/tests/rf-ali-cardapio-016.test.tsx` | Local (Vitest) | E14 | passou |
| C09 Semana que já tem cardápio | web | unidade | `codigo/apps/web-app/modules/menu/tests/rf-ali-cardapio-016.test.tsx` | Local (Vitest) | E14 | passou |
| C10 Deixar uma refeição sem planejar | web | unidade | `codigo/apps/web-app/modules/menu/tests/rf-ali-cardapio-016.test.tsx` | Local (Vitest) | E14 | passou |
| C11 Parar e continuar depois | web | unidade | `codigo/apps/web-app/modules/menu/tests/rf-ali-cardapio-016.test.tsx` | Local (Vitest) | E14 | passou |
| C12 Receita excluída enquanto a montagem estava parada | web | unidade | `codigo/apps/web-app/modules/menu/tests/rf-ali-cardapio-016.test.tsx` | Local (Vitest) | E14 | passou |
| C13 Sem permissão | web | unidade | `codigo/apps/web-app/modules/menu/tests/rf-ali-cardapio-016.test.tsx` | Local (Vitest) | E14 | passou |
| C14 Copiar o jantar de ontem no almoço | web | unidade | `codigo/apps/web-app/modules/menu/tests/rf-ali-cardapio-016.test.tsx` | Local (Vitest) | E14 | passou |
| C15 Copiar no primeiro dia | web | unidade | `codigo/apps/web-app/modules/menu/tests/rf-ali-cardapio-016.test.tsx` | Local (Vitest) | E14 | passou |
| C16 Copiar o dia inteiro | web | unidade | `codigo/apps/web-app/modules/menu/tests/rf-ali-cardapio-016.test.tsx` | Local (Vitest) | E14 | passou |
| C17 Sem dia anterior | web | unidade | `codigo/apps/web-app/modules/menu/tests/rf-ali-cardapio-016.test.tsx` | Local (Vitest) | E14 | passou |
| C01 Começar pelo passo a passo | and | unidade | `codigo/apps/app-android/feature/menu/src/test/kotlin/com/myfamilypal/feature/menu/RfAliCardapio016Test.kt` | Local (JVM, Gradle, nuvem) | E10 | passou |
| C02 Gerar direto, sem o passo a passo | and | unidade | `codigo/apps/app-android/feature/menu/src/test/kotlin/com/myfamilypal/feature/menu/RfAliCardapio016Test.kt` | Local (JVM, Gradle, nuvem) | E10 | passou |
| C03 Escolher as refeições de um dia | and | unidade | `codigo/apps/app-android/feature/menu/src/test/kotlin/com/myfamilypal/feature/menu/RfAliCardapio016Test.kt` | Local (JVM, Gradle, nuvem) | E10 | passou |
| C04 Proporções calculadas a cada escolha | and | unidade | `codigo/apps/app-android/feature/menu/src/test/kotlin/com/myfamilypal/feature/menu/RfAliCardapio016Test.kt` | Local (JVM, Gradle, nuvem) | E10 | passou |
| C05 Sugestões respeitam as restrições | and | unidade | `codigo/apps/app-android/feature/menu/src/test/kotlin/com/myfamilypal/feature/menu/RfAliCardapio016Test.kt` | Local (JVM, Gradle, nuvem) | E10 | passou |
| C06 Repetir em outros dias | and | unidade | `codigo/apps/app-android/feature/menu/src/test/kotlin/com/myfamilypal/feature/menu/RfAliCardapio016Test.kt` | Local (JVM, Gradle, nuvem) | E10 | passou |
| C07 Completar com o app | and | unidade | `codigo/apps/app-android/feature/menu/src/test/kotlin/com/myfamilypal/feature/menu/RfAliCardapio016Test.kt` | Local (JVM, Gradle, nuvem) | E10 | passou |
| C08 Criar o rascunho | and | unidade | `codigo/apps/app-android/feature/menu/src/test/kotlin/com/myfamilypal/feature/menu/RfAliCardapio016Test.kt` | Local (JVM, Gradle, nuvem) | E10 | passou |
| C09 Semana que já tem cardápio | and | unidade | `codigo/apps/app-android/feature/menu/src/test/kotlin/com/myfamilypal/feature/menu/RfAliCardapio016Test.kt` | Local (JVM, Gradle, nuvem) | E10 | passou |
| C10 Deixar uma refeição sem planejar | and | unidade | `codigo/apps/app-android/feature/menu/src/test/kotlin/com/myfamilypal/feature/menu/RfAliCardapio016Test.kt` | Local (JVM, Gradle, nuvem) | E10 | passou |
| C11 Parar e continuar depois | and | unidade | `codigo/apps/app-android/feature/menu/src/test/kotlin/com/myfamilypal/feature/menu/RfAliCardapio016Test.kt` | Local (JVM, Gradle, nuvem) | E10 | passou |
| C12 Receita excluída enquanto a montagem estava parada | and | unidade | `codigo/apps/app-android/feature/menu/src/test/kotlin/com/myfamilypal/feature/menu/RfAliCardapio016Test.kt` | Local (JVM, Gradle, nuvem) | E10 | passou |
| C13 Sem permissão | and | unidade | `codigo/apps/app-android/feature/menu/src/test/kotlin/com/myfamilypal/feature/menu/RfAliCardapio016Test.kt` | Local (JVM, Gradle, nuvem) | E10 | passou |
| C14 Copiar o jantar de ontem no almoço | and | unidade | `codigo/apps/app-android/feature/menu/src/test/kotlin/com/myfamilypal/feature/menu/RfAliCardapio016Test.kt` | Local (JVM, Gradle, nuvem) | E10 | passou |
| C15 Copiar no primeiro dia | and | unidade | `codigo/apps/app-android/feature/menu/src/test/kotlin/com/myfamilypal/feature/menu/RfAliCardapio016Test.kt` | Local (JVM, Gradle, nuvem) | E10 | passou |
| C16 Copiar o dia inteiro | and | unidade | `codigo/apps/app-android/feature/menu/src/test/kotlin/com/myfamilypal/feature/menu/RfAliCardapio016Test.kt` | Local (JVM, Gradle, nuvem) | E10 | passou |
| C17 Sem dia anterior | and | unidade | `codigo/apps/app-android/feature/menu/src/test/kotlin/com/myfamilypal/feature/menu/RfAliCardapio016Test.kt` | Local (JVM, Gradle, nuvem) | E10 | passou |
| C01 Começar pelo passo a passo | ios | unidade | `codigo/apps/app-ios/Packages/Features/Menu/Tests/MFPFeatureMenuTests/RfAliCardapio016Tests.swift` | Local (swift test, macOS) | E11 | passou |
| C02 Gerar direto, sem o passo a passo | ios | unidade | `codigo/apps/app-ios/Packages/Features/Menu/Tests/MFPFeatureMenuTests/RfAliCardapio016Tests.swift` | Local (swift test, macOS) | E11 | passou |
| C03 Escolher as refeições de um dia | ios | unidade | `codigo/apps/app-ios/Packages/Features/Menu/Tests/MFPFeatureMenuTests/RfAliCardapio016Tests.swift` | Local (swift test, macOS) | E11 | passou |
| C04 Proporções calculadas a cada escolha | ios | unidade | `codigo/apps/app-ios/Packages/Features/Menu/Tests/MFPFeatureMenuTests/RfAliCardapio016Tests.swift` | Local (swift test, macOS) | E11 | passou |
| C05 Sugestões respeitam as restrições | ios | unidade | `codigo/apps/app-ios/Packages/Features/Menu/Tests/MFPFeatureMenuTests/RfAliCardapio016Tests.swift` | Local (swift test, macOS) | E11 | passou |
| C06 Repetir em outros dias | ios | unidade | `codigo/apps/app-ios/Packages/Features/Menu/Tests/MFPFeatureMenuTests/RfAliCardapio016Tests.swift` | Local (swift test, macOS) | E11 | passou |
| C07 Completar com o app | ios | unidade | `codigo/apps/app-ios/Packages/Features/Menu/Tests/MFPFeatureMenuTests/RfAliCardapio016Tests.swift` | Local (swift test, macOS) | E11 | passou |
| C08 Criar o rascunho | ios | unidade | `codigo/apps/app-ios/Packages/Features/Menu/Tests/MFPFeatureMenuTests/RfAliCardapio016Tests.swift` | Local (swift test, macOS) | E11 | passou |
| C09 Semana que já tem cardápio | ios | unidade | `codigo/apps/app-ios/Packages/Features/Menu/Tests/MFPFeatureMenuTests/RfAliCardapio016Tests.swift` | Local (swift test, macOS) | E11 | passou |
| C10 Deixar uma refeição sem planejar | ios | unidade | `codigo/apps/app-ios/Packages/Features/Menu/Tests/MFPFeatureMenuTests/RfAliCardapio016Tests.swift` | Local (swift test, macOS) | E11 | passou |
| C11 Parar e continuar depois | ios | unidade | `codigo/apps/app-ios/Packages/Features/Menu/Tests/MFPFeatureMenuTests/RfAliCardapio016Tests.swift` | Local (swift test, macOS) | E11 | passou |
| C12 Receita excluída enquanto a montagem estava parada | ios | unidade | `codigo/apps/app-ios/Packages/Features/Menu/Tests/MFPFeatureMenuTests/RfAliCardapio016Tests.swift` | Local (swift test, macOS) | E11 | passou |
| C13 Sem permissão | ios | unidade | `codigo/apps/app-ios/Packages/Features/Menu/Tests/MFPFeatureMenuTests/RfAliCardapio016Tests.swift` | Local (swift test, macOS) | E11 | passou |
| C14 Copiar o jantar de ontem no almoço | ios | unidade | `codigo/apps/app-ios/Packages/Features/Menu/Tests/MFPFeatureMenuTests/RfAliCardapio016Tests.swift` | Local (swift test, macOS) | E11 | passou |
| C15 Copiar no primeiro dia | ios | unidade | `codigo/apps/app-ios/Packages/Features/Menu/Tests/MFPFeatureMenuTests/RfAliCardapio016Tests.swift` | Local (swift test, macOS) | E11 | passou |
| C16 Copiar o dia inteiro | ios | unidade | `codigo/apps/app-ios/Packages/Features/Menu/Tests/MFPFeatureMenuTests/RfAliCardapio016Tests.swift` | Local (swift test, macOS) | E11 | passou |
| C17 Sem dia anterior | ios | unidade | `codigo/apps/app-ios/Packages/Features/Menu/Tests/MFPFeatureMenuTests/RfAliCardapio016Tests.swift` | Local (swift test, macOS) | E11 | passou |
| C01 Começar pelo passo a passo | ios | E2E | `codigo/e2e-mobile/flows/02-alimentacao/33-montar-o-cardapio-passo-a-passo.yaml` | dev (Maestro, simulador) | E11 | passou |
| C02 Gerar direto, sem o passo a passo | ios | E2E | `codigo/e2e-mobile/flows/02-alimentacao/33-montar-o-cardapio-passo-a-passo.yaml` | dev (Maestro, simulador) | E11 | passou |
| C03 Escolher as refeições de um dia | ios | E2E | `codigo/e2e-mobile/flows/02-alimentacao/33-montar-o-cardapio-passo-a-passo.yaml` | dev (Maestro, simulador) | E11 | passou |
| C04 Proporções calculadas a cada escolha | ios | E2E | `codigo/e2e-mobile/flows/02-alimentacao/33-montar-o-cardapio-passo-a-passo.yaml` | dev (Maestro, simulador) | E11 | passou |
| C05 Sugestões respeitam as restrições | ios | E2E | `codigo/e2e-mobile/flows/02-alimentacao/33-montar-o-cardapio-passo-a-passo.yaml` | dev (Maestro, simulador) | E11 | passou |
| C06 Repetir em outros dias | ios | E2E | `codigo/e2e-mobile/flows/02-alimentacao/33-montar-o-cardapio-passo-a-passo.yaml` | dev (Maestro, simulador) | E11 | passou |
| C07 Completar com o app | ios | E2E | `codigo/e2e-mobile/flows/02-alimentacao/33-montar-o-cardapio-passo-a-passo.yaml` | dev (Maestro, simulador) | E11 | passou |
| C08 Criar o rascunho | ios | E2E | `codigo/e2e-mobile/flows/02-alimentacao/33-montar-o-cardapio-passo-a-passo.yaml` | dev (Maestro, simulador) | E11 | passou |
| C09 Semana que já tem cardápio | ios | E2E | `codigo/e2e-mobile/flows/02-alimentacao/33-montar-o-cardapio-passo-a-passo.yaml` | dev (Maestro, simulador) | E11 | passou |
| C10 Deixar uma refeição sem planejar | ios | E2E | `codigo/e2e-mobile/flows/02-alimentacao/33-montar-o-cardapio-passo-a-passo.yaml` | dev (Maestro, simulador) | E11 | passou |
| C11 Parar e continuar depois | ios | E2E | `codigo/e2e-mobile/flows/02-alimentacao/33-montar-o-cardapio-passo-a-passo.yaml` | dev (Maestro, simulador) | E11 | passou |
| C12 Receita excluída enquanto a montagem estava parada | ios | E2E | `codigo/e2e-mobile/flows/02-alimentacao/33-montar-o-cardapio-passo-a-passo.yaml` | dev (Maestro, simulador) | E11 | passou |
| C13 Sem permissão | ios | E2E | `codigo/e2e-mobile/flows/02-alimentacao/10-outro-adulto-e-dependente-com-conta.yaml` | dev (Maestro, simulador) | E11 | passou |
| C14 Copiar o jantar de ontem no almoço | ios | E2E | `codigo/e2e-mobile/flows/02-alimentacao/33-montar-o-cardapio-passo-a-passo.yaml` | dev (Maestro, simulador) | E11 | passou |
| C15 Copiar no primeiro dia | ios | E2E | `codigo/e2e-mobile/flows/02-alimentacao/33-montar-o-cardapio-passo-a-passo.yaml` | dev (Maestro, simulador) | E11 | passou |
| C16 Copiar o dia inteiro | ios | E2E | `codigo/e2e-mobile/flows/02-alimentacao/33-montar-o-cardapio-passo-a-passo.yaml` | dev (Maestro, simulador) | E11 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-28 | `9a91fa2a6` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#966; anexos em `06-qualidade/auditorias-de-desenvolvimento/02-alimentacao/_local/` |
| E2 | 2026-12-28 | `732b0a66f4` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#983; anexos em `06-qualidade/auditorias-de-desenvolvimento/02-alimentacao/_local/` |
| E3 | 2026-12-28 | `d43c4e6079e8b29904f056e577f0f3f1f7198f3a` | Local (JVM, Gradle, nuvem) | passou | PR titsch-guilherme/my-family-pal#1007: suíte do módulo 02 inteira no Android; anexos em `06-qualidade/auditorias-de-desenvolvimento/02-alimentacao/_local/` |
| E4 | 2026-12-30 | `9215b126ca` | Local (swift test, macOS) | passou | PR titsch-guilherme/my-family-pal#1029; anexos em `06-qualidade/auditorias-de-desenvolvimento/02-alimentacao/_local/` |
| E5 | 2026-12-30 | `61d04aecf7` | Local (swift test, macOS) | passou | PR titsch-guilherme/my-family-pal#1029, com a main em 27cfa6fa4f: pacote Menu inteiro, 198 testes; C02 passa a provar "Gerar direto", e C12 também cobre a receita apagada depois de calculada; anexos em `06-qualidade/auditorias-de-desenvolvimento/02-alimentacao/_local/` |
| E6 | 2026-12-30 | `61d04aecf7` | dev (Maestro, simulador iPhone 18 Pro Max, iOS 27.2) | passou | PR titsch-guilherme/my-family-pal#1029: jornada 02/33 passou; o app é o de `61d04aecf7`; anexos em `06-qualidade/auditorias-de-desenvolvimento/02-alimentacao/_local/` |
| E7 | 2026-12-30 | `600ab5ed7d` | dev (Maestro, simulador iPhone 18 Pro Max, iOS 27.2) | passou | PR titsch-guilherme/my-family-pal#1029: jornada 02/10 passou; o app é o de `61d04aecf7`; anexos em `06-qualidade/auditorias-de-desenvolvimento/02-alimentacao/_local/` |
| E8 | 2026-12-31 | `59f41d00d` | Local (Vitest, nuvem) | passou | PR titsch-guilherme/my-family-pal#1125 |
| E9 | 2027-01-01 | `90ab1f90c` | Local (Vitest, nuvem) | passou | [PR 1133](https://github.com/titsch-guilherme/my-family-pal/pull/1133); web-app: foods 397, menu 227, recipes 84, teclado 70, sem falha; capturas da busca e do cardápio acima de 95% |
| E10 | 2027-01-01 | `a64e3ccf25` | Local (JVM, Gradle, nuvem) | passou | PR do `RF-ALI-CARDAPIO-021` no Android: suíte do app em dev, prod e mock, Lint e `verifyArchitecture` sem falha; capturas das telas em 95% ou mais |
| E11 | 2027-01-01 | `ef9789fa24` | Local (swift test, macOS) e dev (Maestro, simulador do iPhone) | passou | [PR 1158](https://github.com/titsch-guilherme/my-family-pal/pull/1158): suítes `Foods` 373, `Menu` 228, `Recipes` 76 e `Core` 208, sem falha; jornadas 02/33 e 02/10 em `7d844683b2`, com o mesmo código do cardápio |
| E12 | 2027-01-01 | `b6c75b37fa` | Local (Vitest, nuvem) | passou | [PR 1214](https://github.com/titsch-guilherme/my-family-pal/pull/1214), rodada r43: suítes `web-app/foods` 436, `web-app/menu` 256 e `web-app/recipes` 84, sem falha; capturas das telas mudadas refeitas |
| E13 | 2027-01-02 | `c6fc9b8591` | Local (Vitest, nuvem) | passou | [PR 1275](https://github.com/titsch-guilherme/my-family-pal/pull/1275): servico-alimentacao command-side 560 e query-side 370, sem falha |
| E14 | 2027-01-02 | `110f8a6a6e` | Local (Vitest, nuvem) | passou | [PR 1301](https://github.com/titsch-guilherme/my-family-pal/pull/1301): suíte `web-app/menu` 263 de 263; o teste do C08 passa a esperar a semana abrir antes de conferir o endereço, porque às vezes falhava na CI |

## 3. RNF verificados junto

| RNF | Como foi verificado | Execução | Resultado |
|---|---|---|---|

## 4. Revalidações

Uma linha por rodada, escrita pelo `validacao.py revalidar` (`V1` = validação inicial).

| Rodada | Data | Artefatos alterados | Critérios reexecutados | Sem impacto (motivo) | Execução |
|---|---|---|---|---|---|
| V1 | 2026-12-28 | validação inicial | C01, C02, C03, C04, C05, C06, C07, C08, C09, C10, C11, C12, C13, C14, C15, C16, C17 | — | E1 |
| V2 | 2026-12-28 | Contrato `codigo/contratos/nutrition/commands/GenerateWeeklyMenu.v1.json` 9fdac01a→dcec9ebe; Contrato `codigo/contratos/nutrition/queries/GetWeeklyMenu.v1.json` e57a82df→92f8b102; Tela `alimentacao/Cardapio` ba6f6f10→75abd7f9 | C01, C02, C03, C04, C05, C06, C07, C08, C09, C10, C11, C12, C13, C14, C15, C16, C17 | — | E2 |
| V3 | 2026-12-31 | só ali: RF `RF-ALI-CARDAPIO-016` c4568248→ff665f93; Cenário `Sugestões respeitam as restrições` 22259e24→b0ea38ca; RN `RN-ALI-CARDAPIO-021` e89c753a→e9e74ea1; RN `RN-ALI-CARDAPIO-026` novo; RN `RN-ALI-CARDAPIO-027` novo; Contrato `codigo/contratos/nutrition/commands/GenerateWeeklyMenu.v1.json` dcec9ebe→de0288b9; Contrato `codigo/contratos/nutrition/queries/GetWeeklyMenu.v1.json` 92f8b102→a891ebeb; Tela `alimentacao/AdicionarAlimento` novo; Tela `alimentacao/Cardapio` 75abd7f9→6a365010; Componente `FoodItem` novo; Componente `MacroSplit` novo; Componente `NutritionFacts` novo; Componente `ScannerFrame` novo; Fluxo `alimentacao/02-planejar-a-semana` aada71a3→fee2a7d9 | C01, C02, C03, C04, C05, C06, C07, C08, C09, C10, C11, C12, C13, C14, C15, C16, C17 | — | E8 |
| V4 | 2027-01-01 | só web: RF `RF-ALI-CARDAPIO-016` falta em and, ios, web; Cenário `Sugestões respeitam as restrições` falta em and, ios, web; RN `RN-ALI-CARDAPIO-021` falta em and, ios, web; RN `RN-ALI-CARDAPIO-026` falta em and, ios, web; RN `RN-ALI-CARDAPIO-027` falta em and, ios, web; Contrato `codigo/contratos/nutrition/commands/GenerateWeeklyMenu.v1.json` falta em and, ios, web; Contrato `codigo/contratos/nutrition/queries/GetWeeklyMenu.v1.json` falta em and, ios, web; Tela `alimentacao/AdicionarAlimento` falta em and, ios, web; Tela `alimentacao/Cardapio` falta em and, ios, web; Componente `FoodItem` falta em and, ios, web; Componente `MacroSplit` falta em and, ios, web; Componente `NutritionFacts` falta em and, ios, web; Componente `ScannerFrame` falta em and, ios, web; Fluxo `alimentacao/02-planejar-a-semana` falta em and, ios, web | C01, C02, C03, C04, C05, C06, C07, C08, C09, C10, C11, C12, C13, C14, C15, C16, C17 | — | E9 |
| V5 | 2027-01-01 | só and: RF `RF-ALI-CARDAPIO-016` falta em and, ios; Cenário `Sugestões respeitam as restrições` falta em and, ios; RN `RN-ALI-CARDAPIO-021` falta em and, ios; RN `RN-ALI-CARDAPIO-026` falta em and, ios; RN `RN-ALI-CARDAPIO-027` falta em and, ios; Contrato `codigo/contratos/nutrition/commands/GenerateWeeklyMenu.v1.json` falta em and, ios; Contrato `codigo/contratos/nutrition/queries/GetWeeklyMenu.v1.json` falta em and, ios; Tela `alimentacao/AdicionarAlimento` 5b8e8dd6→19c101e0; Tela `alimentacao/Cardapio` falta em and, ios; Componente `FoodItem` falta em and, ios; Componente `MacroSplit` falta em and, ios; Componente `NutritionFacts` falta em and, ios; Componente `ScannerFrame` falta em and, ios; Fluxo `alimentacao/02-planejar-a-semana` falta em and, ios | C01, C02, C03, C04, C05, C06, C07, C08, C09, C10, C11, C12, C13, C14, C15, C16, C17 | — | E10 |
| V6 | 2027-01-01 | só and: RF `RF-ALI-CARDAPIO-016` falta em ios; Cenário `Sugestões respeitam as restrições` falta em ios; RN `RN-ALI-CARDAPIO-021` falta em ios; RN `RN-ALI-CARDAPIO-026` falta em ios; RN `RN-ALI-CARDAPIO-027` falta em ios; Contrato `codigo/contratos/nutrition/commands/GenerateWeeklyMenu.v1.json` falta em ios; Contrato `codigo/contratos/nutrition/queries/GetWeeklyMenu.v1.json` falta em ios; Tela `alimentacao/AdicionarAlimento` 19c101e0→cd615884; Tela `alimentacao/Cardapio` 6a365010→33c0b402; Componente `FoodItem` falta em ios; Componente `MacroSplit` falta em ios; Componente `NutritionFacts` falta em ios; Componente `ScannerFrame` falta em ios; Fluxo `alimentacao/02-planejar-a-semana` falta em ios | — | C01: o desenho do Android não mudou: o protótipo ganhou Tarefas, Calendário e Mais só na navegação do web (DIV-2603) e acertos de conteúdo que o app já segue; C02: o desenho do Android não mudou: o protótipo ganhou Tarefas, Calendário e Mais só na navegação do web (DIV-2603) e acertos de conteúdo que o app já segue; C03: o desenho do Android não mudou: o protótipo ganhou Tarefas, Calendário e Mais só na navegação do web (DIV-2603) e acertos de conteúdo que o app já segue; C04: o desenho do Android não mudou: o protótipo ganhou Tarefas, Calendário e Mais só na navegação do web (DIV-2603) e acertos de conteúdo que o app já segue; C05: o desenho do Android não mudou: o protótipo ganhou Tarefas, Calendário e Mais só na navegação do web (DIV-2603) e acertos de conteúdo que o app já segue; C06: o desenho do Android não mudou: o protótipo ganhou Tarefas, Calendário e Mais só na navegação do web (DIV-2603) e acertos de conteúdo que o app já segue; C07: o desenho do Android não mudou: o protótipo ganhou Tarefas, Calendário e Mais só na navegação do web (DIV-2603) e acertos de conteúdo que o app já segue; C08: o desenho do Android não mudou: o protótipo ganhou Tarefas, Calendário e Mais só na navegação do web (DIV-2603) e acertos de conteúdo que o app já segue; C09: o desenho do Android não mudou: o protótipo ganhou Tarefas, Calendário e Mais só na navegação do web (DIV-2603) e acertos de conteúdo que o app já segue; C10: o desenho do Android não mudou: o protótipo ganhou Tarefas, Calendário e Mais só na navegação do web (DIV-2603) e acertos de conteúdo que o app já segue; C11: o desenho do Android não mudou: o protótipo ganhou Tarefas, Calendário e Mais só na navegação do web (DIV-2603) e acertos de conteúdo que o app já segue; C12: o desenho do Android não mudou: o protótipo ganhou Tarefas, Calendário e Mais só na navegação do web (DIV-2603) e acertos de conteúdo que o app já segue; C13: o desenho do Android não mudou: o protótipo ganhou Tarefas, Calendário e Mais só na navegação do web (DIV-2603) e acertos de conteúdo que o app já segue; C14: o desenho do Android não mudou: o protótipo ganhou Tarefas, Calendário e Mais só na navegação do web (DIV-2603) e acertos de conteúdo que o app já segue; C15: o desenho do Android não mudou: o protótipo ganhou Tarefas, Calendário e Mais só na navegação do web (DIV-2603) e acertos de conteúdo que o app já segue; C16: o desenho do Android não mudou: o protótipo ganhou Tarefas, Calendário e Mais só na navegação do web (DIV-2603) e acertos de conteúdo que o app já segue; C17: o desenho do Android não mudou: o protótipo ganhou Tarefas, Calendário e Mais só na navegação do web (DIV-2603) e acertos de conteúdo que o app já segue | E10 |
| V7 | 2027-01-01 | só ios: RF `RF-ALI-CARDAPIO-016` falta em ios; Cenário `Sugestões respeitam as restrições` falta em ios; RN `RN-ALI-CARDAPIO-021` falta em ios; RN `RN-ALI-CARDAPIO-026` falta em ios; RN `RN-ALI-CARDAPIO-027` falta em ios; Contrato `codigo/contratos/nutrition/commands/GenerateWeeklyMenu.v1.json` falta em ios; Contrato `codigo/contratos/nutrition/queries/GetWeeklyMenu.v1.json` falta em ios; Tela `alimentacao/AdicionarAlimento` falta em ios, web; Tela `alimentacao/Cardapio` falta em ios, web; Componente `FoodItem` falta em ios; Componente `MacroSplit` falta em ios; Componente `NutritionFacts` falta em ios; Componente `ScannerFrame` falta em ios; Fluxo `alimentacao/02-planejar-a-semana` falta em ios | C01, C02, C03, C04, C05, C06, C07, C08, C09, C10, C11, C12, C13, C14, C15, C16, C17 | — | E11 |
| V8 | 2027-01-01 | só web: RN `RN-ALI-CARDAPIO-026` 37bb0734→32114a40; Tela `alimentacao/AdicionarAlimento` cd615884→d2b144de; Tela `alimentacao/Cardapio` 33c0b402→7519d96c | C01, C02, C03, C04, C05, C06, C07, C08, C09, C10, C11, C12, C13, C14, C15, C16, C17 | — | E12 |
| V9 | 2027-01-02 | só ali: RN `RN-ALI-CARDAPIO-026` falta em ali, and, ios; Tela `alimentacao/AdicionarAlimento` falta em and, ios; Tela `alimentacao/Cardapio` falta em and, ios | C01, C02, C03, C04, C05, C06, C07, C08, C09, C10, C11, C12, C13, C14, C15, C16, C17 | — | E13 |

## 5. Critérios retirados

Cenários removidos da história. A linha sai da tabela 1 e fica aqui com a última prova.

| Critério retirado | Retirado em | Rodada | Última execução | Resultado |
|---|---|---|---|---|

## 6. Desvios e observações

Nenhum.
