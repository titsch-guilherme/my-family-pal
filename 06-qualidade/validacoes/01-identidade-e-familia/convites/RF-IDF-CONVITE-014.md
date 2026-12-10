---
id: VAL-RF-IDF-CONVITE-014
status: rascunho
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia/capacidades/convites/historias-de-usuario]
afeta: [servico-identidade-familia, app-android, app-ios]
rf: RF-IDF-CONVITE-014
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-09
---

# Validação — RF-IDF-CONVITE-014 Convite de vínculo de conta Google a perfil de dependente

Requisito: [RF-IDF-CONVITE-014](../../../../01-requisitos-funcionais/01-identidade-e-familia/capacidades/convites/historias-de-usuario/README.md#rf-idf-convite-014--convite-de-vínculo-de-conta-google-a-perfil-de-dependente) · capacidade `convites` · matriz: [RF-IDF-CONVITE-014](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-IDF-CONVITE-014` | `92be2d952a776cb6` | — |
| Cenário | `Criar convite de vínculo` | `d59575cbdcb33ba8` | — |
| Cenário | `Aceitar convite de vínculo` | `92ef55f542d9b867` | — |
| Cenário | `Conta já participa de família` | `a2bd61edf0411f2e` | — |
| RN | `RN-IDF-CONVITE-001` | `33d4f34c2e1b4831` | — |
| RN | `RN-IDF-CONVITE-016` | `71c2322f21dca027` | — |
| Contrato | `codigo/contratos/family/commands/AcceptInvite.v1.json` | `e1b297f5a9fd0c31` | — |
| Contrato | `codigo/contratos/family/events/AccountLinkedToMember.v1.json` | `3738b24f5a6c202f` | — |
| Contrato | `codigo/contratos/family/commands/CreateAccountLinkInvite.v1.json` | `7ce058333fc92f14` | — |
| Tela | `identidade-e-familia/AceitarConvite` | `7ac20c1407b91dbd` | — |
| Tela | `identidade-e-familia/Dependente` | `2a7d5478e00f8102` | — |
| Componente | `Avatar` | `6401c9f0d21fa338` | — |
| Componente | `Badge` | `ee6d5a9ea892e214` | — |
| Componente | `Banner` | `ccded58ba9b878c6` | — |
| Componente | `Button` | `14619664fcc3d575` | — |
| Componente | `Card` | `b02205848c0fef54` | — |
| Componente | `EmptyState` | `e81b481a75b072a7` | — |
| Componente | `Field` | `d0756c9fa4bfc5eb` | — |
| Componente | `IconButton` | `9f61e15a74322502` | — |
| Componente | `ListItem` | `e28783b7588ad6d2` | — |
| Componente | `NavigationRail` | `1ef68b25fb714a8e` | — |
| Componente | `ProgressBar` | `0eee6fe36a1ffd6d` | — |
| Componente | `Sheet` | `893ee580fec3df97` | — |
| Componente | `Snackbar` | `40edabe787a2d1cc` | — |
| Componente | `TopBar` | `b587f4f3dccd38b7` | — |
| Fluxo | `identidade-e-familia/03-aceitar-convite` | `d0a130564255ab73` | — |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-IDF-CONVITE-014` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Criar convite de vínculo | id-fam | unidade (handlers + DynamoDB em memória) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-idf-convite-014.test.ts` | Local (Vitest) | E1 | passou |
| C01 Criar convite de vínculo | and |  |  |  |  |  |
| C01 Criar convite de vínculo | ios |  |  |  |  |  |
| C02 Aceitar convite de vínculo | id-fam | unidade (handlers + DynamoDB em memória) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-idf-convite-014.test.ts` | Local (Vitest) | E1 | passou |
| C02 Aceitar convite de vínculo | and |  |  |  |  |  |
| C02 Aceitar convite de vínculo | ios |  |  |  |  |  |
| C03 Conta já participa de família | id-fam | unidade (handlers + DynamoDB em memória) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-idf-convite-014.test.ts` | Local (Vitest) | E1 | passou |
| C03 Conta já participa de família | and |  |  |  |  |  |
| C03 Conta já participa de família | ios |  |  |  |  |  |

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
