---
id: VAL-RF-IA-TREINO-002
status: rascunho
deriva_de: [01-requisitos-funcionais/04-assistente-ia/capacidades/acompanhamento-de-treino/historias-de-usuario]
afeta: [servico-saude, api-agente, app-android, app-ios, web-app]
rf: RF-IA-TREINO-002
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2027-01-02
---

# Validação — RF-IA-TREINO-002 Painel do treino em andamento

Requisito: [RF-IA-TREINO-002](../../../../01-requisitos-funcionais/04-assistente-ia/capacidades/acompanhamento-de-treino/historias-de-usuario/README.md#rf-ia-treino-002--painel-do-treino-em-andamento) · capacidade `acompanhamento-de-treino` · matriz: [RF-IA-TREINO-002](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-IA-TREINO-002` | `7ecffd1f1d2fa4eb` | — |
| Cenário | `O que o painel mostra` | `fccf73227d9f830b` | — |
| Cenário | `Sempre à vista` | `11ca4a84b2f8edd1` | — |
| Cenário | `Alvos grandes` | `d688bd3a0863623d` | — |
| Cenário | `Tela acesa` | `531cca0be630a844` | — |
| Cenário | `Painel recolhido com o teclado` | `527694aac4890e7e` | — |
| Cenário | `Mesma sessão da tela de execução` | `7ab6891aa281360f` | — |
| Cenário | `Treino de dependente` | `614c94c2f4835f17` | — |
| RN | `RN-IA-TREINO-003` | `4b1338cb2e81436d` | — |
| RN | `RN-IA-TREINO-004` | `56b5ddfaddd8c08e` | — |
| Contrato | `codigo/contratos/agent/queries/GetAssistantStart.v1.json` | `70fe5addee5e43aa` | — |
| Tela | `assistente-ia/Assistente` | `cb461d7686b9d5fb` | — |
| Componente | `Avatar` | `6401c9f0d21fa338` | — |
| Componente | `Badge` | `ee6d5a9ea892e214` | — |
| Componente | `Banner` | `ccded58ba9b878c6` | — |
| Componente | `Button` | `14619664fcc3d575` | — |
| Componente | `ChatBubble` | `67acb76a2d00f116` | — |
| Componente | `Checkbox` | `ea5728feccf3b51b` | — |
| Componente | `Chip` | `7b4bc821aeb40fc0` | — |
| Componente | `Composer` | `87b07821f778a31d` | — |
| Componente | `ConfirmCard` | `ea39d622ca63897c` | — |
| Componente | `EmptyState` | `e81b481a75b072a7` | — |
| Componente | `IconButton` | `9f61e15a74322502` | — |
| Componente | `NavigationRail` | `6018bfc482d1154d` | — |
| Componente | `ProposalCard` | `13e998fd1685dcf7` | — |
| Componente | `RestTimer` | `863e1849bde4e57a` | — |
| Componente | `StatGroup` | `cc5cce7564c42049` | — |
| Componente | `StepProgress` | `31f512198ce7e7a4` | — |
| Componente | `TabBar` | `09a5d97222cbf08e` | — |
| Componente | `TopBar` | `b587f4f3dccd38b7` | — |
| Componente | `ViewCard` | `afaced133da0ed21` | — |
| Componente | `WorkoutCoach` | `9185ee181e1e1f1e` | — |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-IA-TREINO-002` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 O que o painel mostra | sau | — | N/A — a história só pede teste nos apps | — | — | — |
| C01 O que o painel mostra | agente | — | N/A — a história só pede teste nos apps | — | — | — |
| C01 O que o painel mostra | and | mockado (Compose + Robolectric) | `codigo/apps/app-android/feature/assistant/src/test/kotlin/com/myfamilypal/feature/assistant/WorkoutModeTest.kt` | Local (JVM, Gradle) | E3 | passou |
| C01 O que o painel mostra | and | screenshot (Roborazzi) | `06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/roteiro-de-captura.json` | Local (JVM, Gradle) | E3 | passou |
| C01 O que o painel mostra | and | E2E caixa preta (Maestro, contra dev) | `codigo/e2e-mobile/flows/04-assistente-ia/04-modo-treino.yaml` | dev | E10 | passou |
| C01 O que o painel mostra | ios |  |  |  |  |  |
| C01 O que o painel mostra | web | mockado (Testing Library + jsdom) | `codigo/apps/web-app/modules/assistant/tests/treino.test.tsx` | Local (Vitest) | E2 | passou |
| C01 O que o painel mostra | web | screenshot (Chromium) | `06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/roteiro-de-captura.json` | Local (Chromium) | E2 | passou |
| C02 Sempre à vista | sau | — | N/A — a história só pede teste nos apps | — | — | — |
| C02 Sempre à vista | agente | — | N/A — a história só pede teste nos apps | — | — | — |
| C02 Sempre à vista | and | mockado (Compose + Robolectric) | `codigo/apps/app-android/feature/assistant/src/test/kotlin/com/myfamilypal/feature/assistant/WorkoutModeTest.kt` | Local (JVM, Gradle) | E3 | passou |
| C02 Sempre à vista | and | screenshot (Roborazzi) | `06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/roteiro-de-captura.json` | Local (JVM, Gradle) | E3 | passou |
| C02 Sempre à vista | and | E2E caixa preta (Maestro, contra dev) | `codigo/e2e-mobile/flows/04-assistente-ia/09-modo-treino-enquanto-responde.yaml` | dev | E10 | passou |
| C02 Sempre à vista | ios |  |  |  |  |  |
| C02 Sempre à vista | web | mockado (Testing Library + jsdom) | `codigo/apps/web-app/modules/assistant/tests/treino.test.tsx` | Local (Vitest) | E2 | passou |
| C02 Sempre à vista | web | screenshot (Chromium) | `06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/roteiro-de-captura.json` | Local (Chromium) | E2 | passou |
| C03 Alvos grandes | sau | — | N/A — a história só pede teste nos apps | — | — | — |
| C03 Alvos grandes | agente | — | N/A — a história só pede teste nos apps | — | — | — |
| C03 Alvos grandes | and | mockado (Compose + Robolectric) | `codigo/apps/app-android/feature/assistant/src/test/kotlin/com/myfamilypal/feature/assistant/WorkoutModeTest.kt` | Local (JVM, Gradle) | E3 | passou |
| C03 Alvos grandes | and | screenshot (Roborazzi) | `06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/roteiro-de-captura.json` | Local (JVM, Gradle) | E3 | passou |
| C03 Alvos grandes | and | E2E caixa preta (Maestro, contra dev) | `codigo/e2e-mobile/flows/04-assistente-ia/10-tela-acesa-no-modo-treino.yaml` | dev | E8 | passou |
| C03 Alvos grandes | ios |  |  |  |  |  |
| C03 Alvos grandes | web | mockado (Testing Library + jsdom) | `codigo/apps/web-app/modules/assistant/tests/treino.test.tsx` | Local (Vitest) | E2 | passou |
| C03 Alvos grandes | web | screenshot (Chromium) | `06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/roteiro-de-captura.json` | Local (Chromium) | E2 | passou |
| C03 Alvos grandes | web | E2E caixa preta (Playwright, contra dev) | `codigo/e2e-web/journeys/04-assistente-ia/06-treino-com-varios-exercicios.spec.mjs` | dev | E9 | passou |
| C04 Tela acesa | sau | — | N/A — a história só pede teste nos apps | — | — | — |
| C04 Tela acesa | agente | — | N/A — a história só pede teste nos apps | — | — | — |
| C04 Tela acesa | and | mockado (Compose + Robolectric) | `codigo/apps/app-android/feature/assistant/src/test/kotlin/com/myfamilypal/feature/assistant/WorkoutModeTest.kt` | Local (JVM, Gradle) | E3 | passou |
| C04 Tela acesa | and | screenshot (Roborazzi) | `06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/roteiro-de-captura.json` | Local (JVM, Gradle) | E3 | passou |
| C04 Tela acesa | and | E2E caixa preta (Maestro, contra dev) | `codigo/e2e-mobile/flows/04-assistente-ia/10-tela-acesa-no-modo-treino.yaml` | dev | E8 | passou |
| C04 Tela acesa | ios |  |  |  |  |  |
| C04 Tela acesa | web | mockado (Testing Library + jsdom) | `codigo/apps/web-app/modules/assistant/tests/treino.test.tsx` | Local (Vitest) | E2 | passou |
| C04 Tela acesa | web | screenshot (Chromium) | `06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/roteiro-de-captura.json` | Local (Chromium) | E2 | passou |
| C05 Painel recolhido com o teclado | sau | — | N/A — a história só pede teste nos apps | — | — | — |
| C05 Painel recolhido com o teclado | agente | — | N/A — a história só pede teste nos apps | — | — | — |
| C05 Painel recolhido com o teclado | and | mockado (Compose + Robolectric) | `codigo/apps/app-android/feature/assistant/src/test/kotlin/com/myfamilypal/feature/assistant/WorkoutModeTest.kt` | Local (JVM, Gradle) | E3 | passou |
| C05 Painel recolhido com o teclado | and | screenshot (Roborazzi) | `06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/roteiro-de-captura.json` | Local (JVM, Gradle) | E3 | passou |
| C05 Painel recolhido com o teclado | and | E2E caixa preta (Maestro, contra dev) | `codigo/e2e-mobile/flows/04-assistente-ia/04-modo-treino.yaml` | dev | E10 | passou |
| C05 Painel recolhido com o teclado | ios |  |  |  |  |  |
| C05 Painel recolhido com o teclado | web | mockado (Testing Library + jsdom) | `codigo/apps/web-app/modules/assistant/tests/treino.test.tsx` | Local (Vitest) | E2 | passou |
| C05 Painel recolhido com o teclado | web | screenshot (Chromium) | `06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/roteiro-de-captura.json` | Local (Chromium) | E2 | passou |
| C06 Mesma sessão da tela de execução | sau | unitário | `codigo/servicos/api-agente/tests/conversations/workout.test.ts` | Local (Vitest) | E1 | passou |
| C06 Mesma sessão da tela de execução | agente | unitário | `codigo/servicos/api-agente/tests/conversations/workout.test.ts` | Local (Vitest) | E1 | passou |
| C06 Mesma sessão da tela de execução | and | mockado (Compose + Robolectric) | `codigo/apps/app-android/app/src/testMock/kotlin/com/myfamilypal/app/SessionOnDeviceTest.kt` | Local (JVM, Gradle) | E3 | passou |
| C06 Mesma sessão da tela de execução | and | mockado (Compose + Robolectric) | `codigo/apps/app-android/feature/assistant/src/test/kotlin/com/myfamilypal/feature/assistant/WorkoutModeTest.kt` | Local (JVM, Gradle) | E3 | passou |
| C06 Mesma sessão da tela de execução | and | screenshot (Roborazzi) | `06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/roteiro-de-captura.json` | Local (JVM, Gradle) | E3 | passou |
| C06 Mesma sessão da tela de execução | and | E2E caixa preta (Maestro, contra dev) | `codigo/e2e-mobile/flows/04-assistente-ia/04-modo-treino.yaml` | dev | E10 | passou |
| C06 Mesma sessão da tela de execução | ios |  |  |  |  |  |
| C06 Mesma sessão da tela de execução | web | mockado (Testing Library + jsdom) | `codigo/apps/web-app/modules/assistant/tests/treino.test.tsx` | Local (Vitest) | E2 | passou |
| C06 Mesma sessão da tela de execução | web | screenshot (Chromium) | `06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/roteiro-de-captura.json` | Local (Chromium) | E2 | passou |
| C07 Treino de dependente | sau | — | N/A — a história só pede teste nos apps | — | — | — |
| C07 Treino de dependente | agente | — | N/A — a história só pede teste nos apps | — | — | — |
| C07 Treino de dependente | and | mockado (Compose + Robolectric) | `codigo/apps/app-android/app/src/testMock/kotlin/com/myfamilypal/app/SessionOnDeviceTest.kt` | Local (JVM, Gradle) | E3 | passou |
| C07 Treino de dependente | and | mockado (Compose + Robolectric) | `codigo/apps/app-android/feature/assistant/src/test/kotlin/com/myfamilypal/feature/assistant/WorkoutModeTest.kt` | Local (JVM, Gradle) | E3 | passou |
| C07 Treino de dependente | and | screenshot (Roborazzi) | `06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/roteiro-de-captura.json` | Local (JVM, Gradle) | E3 | passou |
| C07 Treino de dependente | and | E2E caixa preta (Maestro, contra dev) | `codigo/e2e-mobile/flows/04-assistente-ia/04-modo-treino.yaml` | dev | E10 | passou |
| C07 Treino de dependente | ios |  |  |  |  |  |
| C07 Treino de dependente | web | mockado (Testing Library + jsdom) | `codigo/apps/web-app/modules/assistant/tests/treino.test.tsx` | Local (Vitest) | E2 | passou |
| C07 Treino de dependente | web | screenshot (Chromium) | `06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/roteiro-de-captura.json` | Local (Chromium) | E2 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-24 | `f6665a10` | Local Linux (nuvem): Vitest do `api-agente` com o `servico-saude` real em memória | passou | PR titsch-guilherme/my-family-pal#509 |
| E2 | 2026-12-24 | `c1aa1aaa` | Local Linux (nuvem): Vitest (web-app: assistant 156, ui-web 126) e capturas no Chromium | passou | PR titsch-guilherme/my-family-pal#520; anexos em `06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/_local/` |
| E3 | 2026-12-31 | `917ea05ce1` | Local Linux (nuvem): Gradle, suíte JVM do app Android (4.822 testes) e capturas do Roborazzi | passou | PR titsch-guilherme/my-family-pal#1123; anexos em `06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/_local/` |
| E4 | 2027-01-01 | `edffed3e48` | dev | passou | PR titsch-guilherme/my-family-pal#1123; jornada 04/04 do Android no emulador, com o app de dev desse commit |
| E5 | 2027-01-01 | `b1677bb546` | dev | passou | PR titsch-guilherme/my-family-pal#1245; jornadas 04/04, 04/09 do Android no emulador, com o app de dev desse commit. O serviço de dev passou de `8352dc86df` para `da59c24960` durante a rodada; os dois têm o #1242 |
| E6 | 2027-01-01 | `0f973c4495` | dev | passou | PR titsch-guilherme/my-family-pal#1245; jornadas 04/04, 04/09 do Android no emulador, com o app de dev desse commit, que já tem a mudança da tela de treino do #1238; serviço de dev em `da59c24960` |
| E7 | 2027-01-02 | `c9c4aa480c` | dev | passou | PR titsch-guilherme/my-family-pal#1262; jornada 04/10 do Android no emulador, pelo `tela-que-apaga.mjs` com o `rodar.sh`: no modo treino, 120 s sem tocar e a tela acesa; fora dele, apagou em 61 s. O app de dev foi compilado de `4b8b5194ef`, com o código do app igual ao desse commit. A primeira tentativa, em `4b8b5194ef`, falhou no preparo do aparelho, e não no app |
| E8 | 2027-01-02 | `e6dcb376fd` | dev | passou | PR titsch-guilherme/my-family-pal#1278; jornadas 04/04, 04/09 e 04/10 do Android no emulador, com o app de dev desse commit. Na 04/10, "Registrar série" medido com 56 pontos, e "−" e "+" com 48 ou mais de área de toque; o desenho de 48 e de 44 quem prova é o `WorkoutModeTest` |
| E9 | 2027-01-02 | `6870435547` | dev | passou | PR titsch-guilherme/my-family-pal#1314; jornada 04/06 do site no Chromium, com o site e os serviços de dev em `7181696608`; cada botão do painel medido com 44 px ou mais, menos os da barra de andamento (`DIV-2886`) |
| E10 | 2027-01-02 | `c9189f5700` | dev | passou | PR titsch-guilherme/my-family-pal#1312; jornadas 04/04 e 04/09 do Android no emulador, com o app de dev desse commit, que manda ao serviço se a série do painel já foi feita; serviço de dev com o #1307 |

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

O teste do `api-agente` roda com o `servico-saude` real em memória: a mesma execução cobre os dois.
