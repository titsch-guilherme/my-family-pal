---
id: VAL-RF-ALI-RESTRICAO-002
status: rascunho
deriva_de: [01-requisitos-funcionais/02-alimentacao/capacidades/preferencias-e-restricoes/historias-de-usuario]
afeta: []
rf: RF-ALI-RESTRICAO-002
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-13
---

# Validação — RF-ALI-RESTRICAO-002 Definir alergias e intolerâncias do membro

Requisito: [RF-ALI-RESTRICAO-002](../../../../01-requisitos-funcionais/02-alimentacao/capacidades/preferencias-e-restricoes/historias-de-usuario/README.md#rf-ali-restricao-002--definir-alergias-e-intolerâncias-do-membro) · capacidade `preferencias-e-restricoes` · matriz: [RF-ALI-RESTRICAO-002](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-ALI-RESTRICAO-002` | `410fa7cf261057f5` | — |
| Cenário | `Marcar alergias` | `b0199f7bbe239cb1` | — |
| Cenário | `Salvar só quando muda` | `4f045d33260970e9` | — |
| Cenário | `Aviso de saúde` | `bd730008bd7e839d` | — |
| RN | `RN-ALI-RESTRICAO-001` | `fe03be968454af33` | — |
| RN | `RN-ALI-RESTRICAO-002` | `56907ebd36cc55fd` | — |
| RN | `RN-ALI-RESTRICAO-007` | `4d0ad4cb3200d9d3` | — |
| Contrato | `codigo/contratos/nutrition/events/DietaryRestrictionsSet.v1.json` | `cfb19f52fd0ef4f3` | — |
| Contrato | `codigo/contratos/nutrition/queries/GetDietaryRestrictions.v1.json` | `7f323bbd548ddbb0` | — |
| Contrato | `codigo/contratos/nutrition/commands/SetDietaryRestrictions.v1.json` | `f75b9fceb963dc73` | — |
| Tela | `alimentacao/Restricoes` | `311a96b6e98dc832` | — |
| Componente | `ActionDock` | `8b6041c420c15255` | — |
| Componente | `Avatar` | `6401c9f0d21fa338` | — |
| Componente | `Badge` | `ee6d5a9ea892e214` | — |
| Componente | `Banner` | `ccded58ba9b878c6` | — |
| Componente | `Button` | `14619664fcc3d575` | — |
| Componente | `Checkbox` | `ea5728feccf3b51b` | — |
| Componente | `Chip` | `e8dd6477845bc4e8` | — |
| Componente | `IconButton` | `9f61e15a74322502` | — |
| Componente | `NavigationRail` | `4feab1921408b8f9` | — |
| Componente | `Snackbar` | `40edabe787a2d1cc` | — |
| Componente | `TabBar` | `09a5d97222cbf08e` | — |
| Componente | `TopBar` | `b587f4f3dccd38b7` | — |
| Fluxo | `alimentacao/03-meta-restricoes-e-catalogo` | `87786323bf578564` | — |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-ALI-RESTRICAO-002` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Marcar alergias | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-restricao-002.test.ts` | Local (Vitest) | E1 | passou |
| C01 Marcar alergias | and | unidade | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/RfAliRestricao002Test.kt` | Local (JVM, Gradle) | E2 | passou |
| C01 Marcar alergias | ios | unidade | `codigo/apps/app-ios/Packages/Features/Foods/Tests/MFPFeatureFoodsTests/RfAliRestricao002Tests.swift` | Local (swift test, macOS) | E2 | passou |
| C01 Marcar alergias | web | unidade | `codigo/apps/web-app/modules/foods/tests/rf-ali-restricao.test.tsx` | Local (Vitest) | E2 | passou |
| C02 Salvar só quando muda | ali | unidade | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-restricao-002.test.ts` | Local (Vitest) | E1 | passou |
| C02 Salvar só quando muda | and | unidade | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/RfAliRestricao002Test.kt` | Local (JVM, Gradle) | E2 | passou |
| C02 Salvar só quando muda | ios | unidade | `codigo/apps/app-ios/Packages/Features/Foods/Tests/MFPFeatureFoodsTests/RfAliRestricao002Tests.swift` | Local (swift test, macOS) | E2 | passou |
| C02 Salvar só quando muda | web | unidade | `codigo/apps/web-app/modules/foods/tests/rf-ali-restricao.test.tsx` | Local (Vitest) | E2 | passou |
| C03 Aviso de saúde | ali | — | N/A — cenário de tela, sem command nem consulta própria no serviço (DEC-117) | — | — | — |
| C03 Aviso de saúde | and | unidade | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/RfAliRestricao002Test.kt` | Local (JVM, Gradle) | E2 | passou |
| C03 Aviso de saúde | ios | unidade | `codigo/apps/app-ios/Packages/Features/Foods/Tests/MFPFeatureFoodsTests/RfAliRestricao002Tests.swift` | Local (swift test, macOS) | E2 | passou |
| C03 Aviso de saúde | web | unidade | `codigo/apps/web-app/modules/foods/tests/rf-ali-restricao.test.tsx` | Local (Vitest) | E2 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-13 | `5ce50c16` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#67; anexos em `06-qualidade/auditorias-de-desenvolvimento/02-alimentacao/_local/` |
| E2 | 2026-12-13 | `f9f47d5f` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#67; anexos em `06-qualidade/auditorias-de-desenvolvimento/02-alimentacao/_local/` |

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
