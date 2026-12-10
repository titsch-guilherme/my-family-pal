---
id: VAL-RF-IDF-MEMBRO-010
status: rascunho
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia/capacidades/cadastro-de-membros/historias-de-usuario]
afeta: [servico-identidade-familia, web-app, app-android, app-ios]
rf: RF-IDF-MEMBRO-010
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-09
---

# Validação — RF-IDF-MEMBRO-010 Ações conforme papel, em todos os canais

Requisito: [RF-IDF-MEMBRO-010](../../../../01-requisitos-funcionais/01-identidade-e-familia/capacidades/cadastro-de-membros/historias-de-usuario/README.md#rf-idf-membro-010--ações-conforme-papel-em-todos-os-canais) · capacidade `cadastro-de-membros` · matriz: [RF-IDF-MEMBRO-010](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-IDF-MEMBRO-010` | `b545fd749c1c6927` | — |
| Cenário | `Interface esconde ações não permitidas` | `38772e31609e8678` | — |
| Cenário | `Servidor recusa mesmo sem a interface` | `5ffaba13f518a578` | — |
| Cenário | `Mesma regra no assistente` | `158567a21fd10d85` | — |
| RN | `RN-IDF-MEMBRO-012` | `381815c0c6cf9a74` | — |
| RN | `RN-IDF-MEMBRO-013` | `04e7ef5e5b250112` | — |
| Tela | `identidade-e-familia/PerfilAdulto` | `a16274fc6d1b8e61` | — |
| Componente | `Avatar` | `6401c9f0d21fa338` | — |
| Componente | `Badge` | `ee6d5a9ea892e214` | — |
| Componente | `Banner` | `ccded58ba9b878c6` | — |
| Componente | `Button` | `14619664fcc3d575` | — |
| Componente | `Card` | `b02205848c0fef54` | — |
| Componente | `Field` | `d0756c9fa4bfc5eb` | — |
| Componente | `IconButton` | `9f61e15a74322502` | — |
| Componente | `NavigationRail` | `1ef68b25fb714a8e` | — |
| Componente | `Sheet` | `893ee580fec3df97` | — |
| Componente | `TopBar` | `b587f4f3dccd38b7` | — |
| Fluxo | `identidade-e-familia/04-perfil-sair-e-excluir-conta` | `44ea7df83fd70f6b` | — |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-IDF-MEMBRO-010` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Interface esconde ações não permitidas | id-fam | unidade (handlers + DynamoDB em memória) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-idf-membro-010.test.ts` | Local (Vitest) | E1 | passou |
| C01 Interface esconde ações não permitidas | web | unidade + UI (jsdom) | `codigo/apps/web-app/modules/family/tests/rf-idf-membro.test.tsx` | Local (Vitest) | E1 | passou |
| C01 Interface esconde ações não permitidas | and | unidade (ViewModel + gateway em memória) | `codigo/apps/app-android/feature/family/src/test/kotlin/com/myfamilypal/feature/family/FamilyAndMembersTest.kt` | Local (JVM, Gradle) | E1 | passou |
| C01 Interface esconde ações não permitidas | ios | unidade (modelo + gateway em memória) | `codigo/apps/app-ios/Packages/Features/Family/Tests/MFPFeatureFamilyTests/FamilyTests.swift` | Local (swift test, macOS) | E1 | passou |
| C02 Servidor recusa mesmo sem a interface | id-fam | unidade (handlers + DynamoDB em memória) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-idf-membro-010.test.ts` | Local (Vitest) | E1 | passou |
| C02 Servidor recusa mesmo sem a interface | web |  |  |  |  |  |
| C02 Servidor recusa mesmo sem a interface | and |  |  |  |  |  |
| C02 Servidor recusa mesmo sem a interface | ios |  |  |  |  |  |
| C03 Mesma regra no assistente | id-fam | unidade (handlers + DynamoDB em memória) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-idf-membro-010.test.ts` | Local (Vitest) | E1 | passou |
| C03 Mesma regra no assistente | web |  |  |  |  |  |
| C03 Mesma regra no assistente | and |  |  |  |  |  |
| C03 Mesma regra no assistente | ios |  |  |  |  |  |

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
