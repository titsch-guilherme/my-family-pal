---
id: VAL-RF-IDF-CONVITE-004
status: rascunho
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia/capacidades/convites/historias-de-usuario]
afeta: [servico-identidade-familia, app-android, app-ios]
rf: RF-IDF-CONVITE-004
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-09
---

# Validação — RF-IDF-CONVITE-004 Abertura do link (app instalado ou não)

Requisito: [RF-IDF-CONVITE-004](../../../../01-requisitos-funcionais/01-identidade-e-familia/capacidades/convites/historias-de-usuario/README.md#rf-idf-convite-004--abertura-do-link-decidido-em-2026-12-07-pq-021) · capacidade `convites` · matriz: [RF-IDF-CONVITE-004](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-IDF-CONVITE-004` | `0c9959a223ba99e3` | — |
| Cenário | `App instalado` | `f6f72fbdcfb514a2` | — |
| Cenário | `App não instalado em celular` | `14681ca03d98f242` | — |
| Cenário | `Convite preservado após instalar (decidido em 2026-12-07, PQ-021)` | `03e9ad4dc22c5223` | — |
| Cenário | `O link funciona em qualquer ambiente` | `7e01ce8e9bd549e7` | — |
| Cenário | `App de outro ambiente instalado` | `5f659ad766dd9694` | — |
| Cenário | `Continuar no navegador ou link aberto no computador` | `57a17c8ebb1f94cb` | — |
| RN | `RN-IDF-CONVITE-006` | `731fdeb4cbf85be1` | — |
| RN | `RN-IDF-CONVITE-018` | `4e2b9fc8e8eabb51` | — |
| Contrato | `codigo/contratos/family/queries/GetInvitePreview.v1.json` | `80234b6d0ef06489` | — |
| Tela | `identidade-e-familia/AceitarConvite` | `7ac20c1407b91dbd` | — |
| Tela | `identidade-e-familia/ConviteWeb` | `63aff9d332d8db16` | — |
| Componente | `Avatar` | `6401c9f0d21fa338` | — |
| Componente | `Banner` | `ccded58ba9b878c6` | — |
| Componente | `Button` | `14619664fcc3d575` | — |
| Componente | `EmptyState` | `e81b481a75b072a7` | — |
| Componente | `ProgressBar` | `0eee6fe36a1ffd6d` | — |
| Componente | `Sheet` | `893ee580fec3df97` | — |
| Fluxo | `identidade-e-familia/02-adicionar-membro-e-convidar` | `8503937857032cd9` | — |
| Fluxo | `identidade-e-familia/03-aceitar-convite` | `d0a130564255ab73` | — |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-IDF-CONVITE-004` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 App instalado | id-fam | unidade (handlers + DynamoDB em memória) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/query-side/tests/rf-idf-convite-004.test.ts` | Local (Vitest) | E1 | passou |
| C01 App instalado | and |  |  |  |  |  |
| C01 App instalado | ios |  |  |  |  |  |
| C02 App não instalado em celular | id-fam | unidade (handlers + DynamoDB em memória) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/query-side/tests/rf-idf-convite-004.test.ts` | Local (Vitest) | E1 | passou |
| C02 App não instalado em celular | and |  |  |  |  |  |
| C02 App não instalado em celular | ios |  |  |  |  |  |
| C03 Convite preservado após instalar (decidido em 2026-12-07, PQ-021) | id-fam | — | N/A — recuperar o link após a instalação é do app (Install Referrer / área de transferência); o serviço só responde à prévia pelo token, já coberta em C01/C02 | — | — | — |
| C03 Convite preservado após instalar (decidido em 2026-12-07, PQ-021) | and |  |  |  |  |  |
| C03 Convite preservado após instalar (decidido em 2026-12-07, PQ-021) | ios |  |  |  |  |  |
| C04 O link funciona em qualquer ambiente | id-fam | unidade (handlers + DynamoDB em memória) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/query-side/tests/rf-idf-convite-004.test.ts` | Local (Vitest) | E1 | passou |
| C04 O link funciona em qualquer ambiente | and |  |  |  |  |  |
| C04 O link funciona em qualquer ambiente | ios |  |  |  |  |  |
| C05 App de outro ambiente instalado | id-fam | — | N/A — o roteamento é dos App Links/universal links por host de ambiente (assetlinks/AASA) e do link com o host do ambiente (C04); o serviço de cada ambiente só conhece os próprios convites | — | — | — |
| C05 App de outro ambiente instalado | and |  |  |  |  |  |
| C05 App de outro ambiente instalado | ios |  |  |  |  |  |
| C06 Continuar no navegador ou link aberto no computador | id-fam | — | N/A — a tela de aceite é do web-app; o serviço usa as mesmas rotas `GetInvitePreview`/`AcceptInvite` já cobertas em C01/C02 | — | — | — |
| C06 Continuar no navegador ou link aberto no computador | and |  |  |  |  |  |
| C06 Continuar no navegador ou link aberto no computador | ios |  |  |  |  |  |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-09 | `a75d4f4` | Local macOS: Vitest (serviço, web-app), Gradle JVM (Android), swift test (iOS) | passou | branch `claude/project-thread-c521po`; ainda sem CI nem PR |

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
