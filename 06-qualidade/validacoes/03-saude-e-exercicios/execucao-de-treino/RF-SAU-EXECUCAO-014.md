---
id: VAL-RF-SAU-EXECUCAO-014
status: rascunho
deriva_de: [01-requisitos-funcionais/03-saude-e-exercicios/capacidades/execucao-de-treino/historias-de-usuario]
afeta: []
rf: RF-SAU-EXECUCAO-014
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-26
---

# Validação — RF-SAU-EXECUCAO-014 Escolher o som do fim do descanso

Requisito: [RF-SAU-EXECUCAO-014](../../../../01-requisitos-funcionais/03-saude-e-exercicios/capacidades/execucao-de-treino/historias-de-usuario/README.md#rf-sau-execucao-014--escolher-o-som-do-fim-do-descanso) · capacidade `execucao-de-treino` · matriz: [RF-SAU-EXECUCAO-014](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-SAU-EXECUCAO-014` | `29e380eb0d37ad22` | — |
| Cenário | `Som padrão` | `8cfd49cbbf351b63` | — |
| Cenário | `Escolher o som grave` | `be3247679dde03a5` | — |
| Cenário | `A escolha vale em todos os aparelhos` | `a33cedf7c519f169` | — |
| Cenário | `Som desligado na execução` | `697cea35d9e037ed` | — |
| RN | `RN-SAU-EXECUCAO-013` | `19e87315a39b2e01` | — |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-SAU-EXECUCAO-014` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Som padrão | id-fam | unidade | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-sau-execucao-014.test.ts` | Local (Vitest) | E1 | passou |
| C01 Som padrão | and |  |  |  |  |  |
| C01 Som padrão | ios | unitário (aviso do fim do descanso) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/LiveActivityRestAlertsTests.swift` | Local (swift test, macOS) | E3 | passou |
| C01 Som padrão | ios | mockado (ViewInspector + repositórios em memória) | `codigo/apps/app-ios/Packages/Features/Family/Tests/MFPFeatureFamilyTests/RfIdfMembro011Tests.swift` | Local (swift test, macOS) | E3 | passou |
| C01 Som padrão | web | unidade | `codigo/apps/web-app/modules/workouts/tests/rf-sau-execucao-014-unidades.test.ts` | Local (Vitest) | E2 | passou |
| C01 Som padrão | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-execucao-014.test.tsx` | Local (Vitest) | E2 | passou |
| C01 Som padrão | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/family/tests/rf-idf-preferencias.test.tsx` | Local (Vitest) | E2 | passou |
| C02 Escolher o som grave | id-fam | unidade | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-sau-execucao-014.test.ts` | Local (Vitest) | E1 | passou |
| C02 Escolher o som grave | and |  |  |  |  |  |
| C02 Escolher o som grave | ios | mockado (ViewInspector + repositórios em memória) | `codigo/apps/app-ios/Packages/Features/Family/Tests/MFPFeatureFamilyTests/RfIdfMembro011Tests.swift` | Local (swift test, macOS) | E3 | passou |
| C02 Escolher o som grave | ios | screenshot | `codigo/apps/app-ios/Packages/Features/Family/Tests/MFPFeatureFamilyTests/FamilySnapshotTests.swift` | Local (Xcode, simulador de iPhone) | E3 | passou |
| C02 Escolher o som grave | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-execucao-014.test.tsx` | Local (Vitest) | E2 | passou |
| C02 Escolher o som grave | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/family/tests/rf-idf-preferencias.test.tsx` | Local (Vitest) | E2 | passou |
| C02 Escolher o som grave | web | screenshot (Chromium) | `06-qualidade/auditorias-de-desenvolvimento/01-identidade-e-familia/roteiro-de-captura.json` | Local (Chromium) | E2 | passou |
| C03 A escolha vale em todos os aparelhos | id-fam | unidade | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-sau-execucao-014.test.ts` | Local (Vitest) | E1 | passou |
| C03 A escolha vale em todos os aparelhos | and |  |  |  |  |  |
| C03 A escolha vale em todos os aparelhos | ios | mockado (preferências da conta, serviço em memória) | `codigo/apps/app-ios/Packages/Core/Tests/MFPNavigationTests/MemberPreferencesStoreTests.swift` | Local (swift test, macOS) | E3 | passou |
| C03 A escolha vale em todos os aparelhos | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-execucao-014.test.tsx` | Local (Vitest) | E2 | passou |
| C04 Som desligado na execução | id-fam | — | N/A — acontece no aparelho; a tabela de casos de teste não pede o serviço | — | — | — |
| C04 Som desligado na execução | and |  |  |  |  |  |
| C04 Som desligado na execução | ios | unitário (aviso do fim do descanso) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/LiveActivityRestAlertsTests.swift` | Local (swift test, macOS) | E3 | passou |
| C04 Som desligado na execução | web | unidade | `codigo/apps/web-app/modules/workouts/tests/rf-sau-execucao-014-unidades.test.ts` | Local (Vitest) | E2 | passou |
| C04 Som desligado na execução | web | mockado (Testing Library + jsdom, serviço em memória) | `codigo/apps/web-app/modules/workouts/tests/rf-sau-execucao-014.test.tsx` | Local (Vitest) | E2 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-26 | `5a0d2bc419` | Local (Vitest) | passou | [PR 825](https://github.com/titsch-guilherme/my-family-pal/pull/825); servico-identidade-familia: command-side 246, query-side 160 |
| E2 | 2026-12-26 | `1b9fa150bf` | Local (Vitest e Chromium) | passou | https://github.com/titsch-guilherme/my-family-pal/pull/831 |
| E3 | 2026-12-26 | `a839b5f83` | Local (swift test, macOS e Xcode, simulador de iPhone) | passou | [PR 837](https://github.com/titsch-guilherme/my-family-pal/pull/837); app-ios: Core 132, Família 250, Workouts 273, capturas do 01 133 e do 03 94 |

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

O campo da conta, no serviço, entra antes dos aplicativos: o serviço sem ele recusa o pedido inteiro. O Android preenche as linhas dele no próprio PR.

Os seis textos `preferences.restSound*` do catálogo entraram com o som no web, com o carimbo da DIV-524, e o iPhone acrescentou o destino dele, com a troca do `rest-countdown.wav`. O Android (PR 618) acrescenta o seu.

No iPhone, a jornada entre dois aparelhos do C03 (E2E) ainda não existe. O teste da tabela prova os dois lados com o serviço em memória: a escolha vai para a conta, e a de outro aparelho vem dela.
