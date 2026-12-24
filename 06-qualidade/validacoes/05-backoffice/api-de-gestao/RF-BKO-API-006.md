---
id: VAL-RF-BKO-API-006
status: rascunho
deriva_de: [01-requisitos-funcionais/05-backoffice/capacidades/api-de-gestao/historias-de-usuario]
afeta: [servico-identidade-familia]
rf: RF-BKO-API-006
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-24
---

# Validação — RF-BKO-API-006 Executar as ações de família pela API

Requisito: [RF-BKO-API-006](../../../../01-requisitos-funcionais/05-backoffice/capacidades/api-de-gestao/historias-de-usuario/README.md#rf-bko-api-006--executar-as-ações-de-família-pela-api) · capacidade `api-de-gestao` · matriz: [RF-BKO-API-006](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-BKO-API-006` | `1699eae97a729325` | — |
| Cenário | `Bloquear pela API` | `590ca702da24c4b6` | — |
| Cenário | `Irreversível pela API` | `1639eabca1db4717` | — |
| RN | `RN-BKO-API-002` | `933161c47de7b3c4` | — |
| Contrato | `codigo/contratos/family/admin/commands/AdminBlockFamily.v1.json` | `418b8035b0aec3d2` | — |
| Contrato | `codigo/contratos/family/admin/commands/AdminBlockUser.v1.json` | `38f7f1ff500aaa9f` | — |
| Contrato | `codigo/contratos/family/admin/commands/AdminDeleteUserAccount.v1.json` | `e36db12c67100b10` | — |
| Contrato | `codigo/contratos/family/admin/commands/AdminDemoteMember.v1.json` | `325f822fc399eda0` | — |
| Contrato | `codigo/contratos/family/admin/commands/AdminEndUserSessions.v1.json` | `0275a15eebac75eb` | — |
| Contrato | `codigo/contratos/family/admin/commands/AdminExportUserData.v1.json` | `4eeb70f8dc74b4e2` | — |
| Contrato | `codigo/contratos/family/admin/commands/AdminPromoteMember.v1.json` | `9320495e703feafa` | — |
| Contrato | `codigo/contratos/family/admin/commands/AdminRemoveMember.v1.json` | `d9869123666d822e` | — |
| Contrato | `codigo/contratos/family/admin/commands/AdminRevokeInvite.v1.json` | `35141fb79f5f5ff2` | — |
| Contrato | `codigo/contratos/family/admin/commands/AdminUnblockFamily.v1.json` | `541f93f68387ff8f` | — |
| Contrato | `codigo/contratos/family/admin/commands/AdminUnblockUser.v1.json` | `8e11ee33fe0f95da` | — |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-BKO-API-006` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Bloquear pela API | id-fam |  |  |  |  |  |
| C02 Irreversível pela API | id-fam |  |  |  |  |  |
| C01 Bloquear pela API | id-fam | mockado | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-bko-acao-006.test.ts` | Local (Vitest) | E1 | passou |
| C02 Irreversível pela API | id-fam | mockado | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-bko-acao-006.test.ts` | Local (Vitest) | E1 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-24 | `7738adaf` | Local (Vitest) | passou | PR do serviço das ações de família; anexos em `06-qualidade/auditorias-de-desenvolvimento/05-backoffice/_local/` |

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
