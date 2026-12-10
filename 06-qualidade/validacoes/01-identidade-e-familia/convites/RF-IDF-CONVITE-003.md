---
id: VAL-RF-IDF-CONVITE-003
status: rascunho
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia/capacidades/convites/historias-de-usuario]
afeta: [servico-identidade-familia, web-app, app-android, app-ios]
rf: RF-IDF-CONVITE-003
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-09
---

# Validação — RF-IDF-CONVITE-003 Membro pendente após compartilhar

Requisito: [RF-IDF-CONVITE-003](../../../../01-requisitos-funcionais/01-identidade-e-familia/capacidades/convites/historias-de-usuario/README.md#rf-idf-convite-003--membro-pendente-após-compartilhar) · capacidade `convites` · matriz: [RF-IDF-CONVITE-003](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-IDF-CONVITE-003` | `42e94672eae2ae16` | — |
| Cenário | `Membro pendente aparece na lista` | `85fd0cebaab88d7f` | — |
| Cenário | `Folha de compartilhamento fechada sem enviar` | `04b0cfe52752cc0b` | — |
| RN | `RN-IDF-CONVITE-004` | `81931f5f10babfea` | — |
| Contrato | `codigo/contratos/family/queries/ListFamilyMembers.v1.json` | `0f942220e7b67379` | — |
| Contrato | `codigo/contratos/family/queries/ListPendingInvites.v1.json` | `89ce610bb419de8f` | — |
| Tela | `identidade-e-familia/Familia` | `10c217d27ca396e3` | — |
| Componente | `ActionDock` | `8b6041c420c15255` | — |
| Componente | `Avatar` | `6401c9f0d21fa338` | — |
| Componente | `Badge` | `ee6d5a9ea892e214` | — |
| Componente | `Button` | `14619664fcc3d575` | — |
| Componente | `Field` | `d0756c9fa4bfc5eb` | — |
| Componente | `IconButton` | `9f61e15a74322502` | — |
| Componente | `ListItem` | `e28783b7588ad6d2` | — |
| Componente | `NavigationRail` | `1ef68b25fb714a8e` | — |
| Componente | `ProgressBar` | `0eee6fe36a1ffd6d` | — |
| Componente | `Sheet` | `893ee580fec3df97` | — |
| Componente | `Snackbar` | `40edabe787a2d1cc` | — |
| Componente | `TabBar` | `09a5d97222cbf08e` | — |
| Componente | `TopBar` | `b587f4f3dccd38b7` | — |
| Fluxo | `identidade-e-familia/02-adicionar-membro-e-convidar` | `8503937857032cd9` | — |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-IDF-CONVITE-003` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Membro pendente aparece na lista | id-fam | unidade (handlers + DynamoDB em memória) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/query-side/tests/rf-idf-convite-003.test.ts` | Local (Vitest) | E1 | passou |
| C01 Membro pendente aparece na lista | web | unidade + UI (jsdom) | `codigo/apps/web-app/modules/family/tests/rf-idf-convite.test.tsx` | Local (Vitest) | E1 | passou |
| C01 Membro pendente aparece na lista | and | unidade (ViewModel + gateway em memória) | `codigo/apps/app-android/feature/family/src/test/kotlin/com/myfamilypal/feature/family/InvitesTest.kt` | Local (JVM, Gradle) | E1 | passou |
| C01 Membro pendente aparece na lista | ios | unidade (modelo + gateway em memória) | `codigo/apps/app-ios/Packages/Features/Family/Tests/MFPFeatureFamilyTests/FamilyTests.swift` | Local (swift test, macOS) | E1 | passou |
| C02 Folha de compartilhamento fechada sem enviar | id-fam | unidade (handlers + DynamoDB em memória) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/query-side/tests/rf-idf-convite-003.test.ts` | Local (Vitest) | E1 | passou |
| C02 Folha de compartilhamento fechada sem enviar | web |  |  |  |  |  |
| C02 Folha de compartilhamento fechada sem enviar | and |  |  |  |  |  |
| C02 Folha de compartilhamento fechada sem enviar | ios |  |  |  |  |  |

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
