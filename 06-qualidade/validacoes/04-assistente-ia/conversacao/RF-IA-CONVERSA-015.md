---
id: VAL-RF-IA-CONVERSA-015
status: rascunho
deriva_de: [01-requisitos-funcionais/04-assistente-ia/capacidades/conversacao/historias-de-usuario]
afeta: [, web-app]
rf: RF-IA-CONVERSA-015
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2027-01-02
---

# Validação — RF-IA-CONVERSA-015 Ditado por voz

Requisito: [RF-IA-CONVERSA-015](../../../../01-requisitos-funcionais/04-assistente-ia/capacidades/conversacao/historias-de-usuario/README.md#rf-ia-conversa-015--ditado-por-voz) · capacidade `conversacao` · matriz: [RF-IA-CONVERSA-015](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-IA-CONVERSA-015` | `7d90e8f485d728ab` | — |
| Cenário | `Ditar` | `2e229312a4dc5c2f` | — |
| Cenário | `Revisar antes de enviar` | `7d37973643edc485` | — |
| Cenário | `Envio ao fim da fala no modo treino` | `3e3eda6640e0b8f5` | — |
| Cenário | `O servidor só recebe texto` | `29e3971225e909e6` | — |
| Cenário | `Aparelho sem transcrição local` | `6a625e93ec1660f4` | — |
| Cenário | `Permissão negada` | `bdf6e4ede89f805e` | — |
| Cenário | `Resposta em texto` | `65e4f2f2edfe5ae0` | — |
| RN | `RN-IA-CONVERSA-020` | `e35e626a4ea8f68c` | — |
| Contrato | `codigo/contratos/agent/commands/SendMessage.v1.json` | `e8af92d60ec628d3` | — |
| Tela | `assistente-ia/Assistente` | `e3676d7e48902c4b` | — |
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

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-IA-CONVERSA-015` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Ditar | and | mockado (Compose + Robolectric) | `codigo/apps/app-android/feature/assistant/src/test/kotlin/com/myfamilypal/feature/assistant/DictationTest.kt` | Local (JVM, Gradle) | E2 | passou |
| C01 Ditar | and | screenshot (Roborazzi) | `06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/roteiro-de-captura.json` | Local (JVM, Gradle) | E2 | passou |
| C01 Ditar | ios |  |  |  |  |  |
| C01 Ditar | web | mockado (Vitest + Testing Library) e screenshot | `codigo/apps/web-app/modules/assistant/tests/ditado.test.tsx` | Local (Vitest) | E1 | passou |
| C02 Revisar antes de enviar | and | mockado (Compose + Robolectric) | `codigo/apps/app-android/feature/assistant/src/test/kotlin/com/myfamilypal/feature/assistant/DictationTest.kt` | Local (JVM, Gradle) | E2 | passou |
| C02 Revisar antes de enviar | and | screenshot (Roborazzi) | `06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/roteiro-de-captura.json` | Local (JVM, Gradle) | E2 | passou |
| C02 Revisar antes de enviar | ios |  |  |  |  |  |
| C02 Revisar antes de enviar | web | mockado (Vitest + Testing Library) e screenshot | `codigo/apps/web-app/modules/assistant/tests/ditado.test.tsx` | Local (Vitest) | E1 | passou |
| C03 Envio ao fim da fala no modo treino | and | mockado (Compose + Robolectric) | `codigo/apps/app-android/feature/assistant/src/test/kotlin/com/myfamilypal/feature/assistant/WorkoutModeTest.kt` | Local (JVM, Gradle) | E2 | passou |
| C03 Envio ao fim da fala no modo treino | and | screenshot (Roborazzi) | `06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/roteiro-de-captura.json` | Local (JVM, Gradle) | E2 | passou |
| C03 Envio ao fim da fala no modo treino | ios |  |  |  |  |  |
| C03 Envio ao fim da fala no modo treino | web | mockado (Vitest + Testing Library) | `codigo/apps/web-app/modules/assistant/tests/ditado.test.tsx` | Local (Vitest) | E1 | passou |
| C04 O servidor só recebe texto | and | mockado (Compose + Robolectric) | `codigo/apps/app-android/feature/assistant/src/test/kotlin/com/myfamilypal/feature/assistant/DictationTest.kt` | Local (JVM, Gradle) | E2 | passou |
| C04 O servidor só recebe texto | and | screenshot (Roborazzi) | `06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/roteiro-de-captura.json` | Local (JVM, Gradle) | E2 | passou |
| C04 O servidor só recebe texto | ios |  |  |  |  |  |
| C04 O servidor só recebe texto | web | mockado (Vitest + Testing Library) e screenshot | `codigo/apps/web-app/modules/assistant/tests/ditado.test.tsx` | Local (Vitest) | E1 | passou |
| C05 Aparelho sem transcrição local | and | mockado (Compose + Robolectric) | `codigo/apps/app-android/feature/assistant/src/test/kotlin/com/myfamilypal/feature/assistant/DictationTest.kt` | Local (JVM, Gradle) | E2 | passou |
| C05 Aparelho sem transcrição local | and | screenshot (Roborazzi) | `06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/roteiro-de-captura.json` | Local (JVM, Gradle) | E2 | passou |
| C05 Aparelho sem transcrição local | ios |  |  |  |  |  |
| C05 Aparelho sem transcrição local | web | mockado (Vitest + Testing Library) e screenshot | `codigo/apps/web-app/modules/assistant/tests/ditado.test.tsx` | Local (Vitest) | E1 | passou |
| C05 Aparelho sem transcrição local | web | E2E caixa preta (Playwright, contra dev) | `codigo/e2e-web/journeys/04-assistente-ia/07-escolher-e-avaliar.spec.mjs` | dev | E3 | passou |
| C06 Permissão negada | and | mockado (Compose + Robolectric) | `codigo/apps/app-android/feature/assistant/src/test/kotlin/com/myfamilypal/feature/assistant/DictationTest.kt` | Local (JVM, Gradle) | E2 | passou |
| C06 Permissão negada | and | screenshot (Roborazzi) | `06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/roteiro-de-captura.json` | Local (JVM, Gradle) | E2 | passou |
| C06 Permissão negada | ios |  |  |  |  |  |
| C06 Permissão negada | web | mockado (Vitest + Testing Library) e screenshot | `codigo/apps/web-app/modules/assistant/tests/ditado.test.tsx` | Local (Vitest) | E1 | passou |
| C07 Resposta em texto | and | mockado (Compose + Robolectric) | `codigo/apps/app-android/feature/assistant/src/test/kotlin/com/myfamilypal/feature/assistant/DictationTest.kt` | Local (JVM, Gradle) | E2 | passou |
| C07 Resposta em texto | and | screenshot (Roborazzi) | `06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/roteiro-de-captura.json` | Local (JVM, Gradle) | E2 | passou |
| C07 Resposta em texto | ios |  |  |  |  |  |
| C07 Resposta em texto | web | mockado (Vitest + Testing Library) | `codigo/apps/web-app/modules/assistant/tests/ditado.test.tsx` | Local (Vitest) | E1 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-25 | `a9eadd592` | Local Linux (nuvem): Vitest (assistant 222, ui-web 135) e capturas no Chromium (392 do Assistente, 380 comparadas) | passou | PR titsch-guilherme/my-family-pal#679; anexos em `06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/_local/` |
| E2 | 2026-12-31 | `917ea05ce1` | Local Linux (nuvem): Gradle, suíte JVM do app Android (4.822 testes) e capturas do Roborazzi | passou | PR titsch-guilherme/my-family-pal#1123; anexos em `06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/_local/` |
| E3 | 2027-01-02 | `541aeff568` | dev | passou | PR titsch-guilherme/my-family-pal#@PR@; jornada 04/07 do site no Chromium, com o site e os serviços de dev em `078d46504c` |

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

- Os testes usam um reconhecedor de fala simulado. Falta provar com microfone num Chrome real que o ditado roda no próprio aparelho.
- C06: no web não há o botão "Abrir configurações" (DEC-1524, DIV-1520).
- C03: o pedido vai sozinho quando o aparelho encerra a escuta pelo silêncio. Quem toca em "Parar de ouvir" fica com o texto no campo, para revisar, e o pedido também fica no campo quando não pode sair na hora (resposta em andamento ou texto acima do limite). Escuta cortada no meio por outra causa (outra aba, erro do reconhecedor) também não envia: a frase pode estar incompleta (achado da revisão do PR 679).
