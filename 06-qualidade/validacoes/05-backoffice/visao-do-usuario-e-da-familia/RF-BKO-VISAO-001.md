---
id: VAL-RF-BKO-VISAO-001
status: rascunho
deriva_de: [01-requisitos-funcionais/05-backoffice/capacidades/visao-do-usuario-e-da-familia/historias-de-usuario]
afeta: [servico-identidade-familia, servico-alimentacao, servico-saude, web-admin-app]
rf: RF-BKO-VISAO-001
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-24
---

# Validação — RF-BKO-VISAO-001 Buscar usuário ou família

Requisito: [RF-BKO-VISAO-001](../../../../01-requisitos-funcionais/05-backoffice/capacidades/visao-do-usuario-e-da-familia/historias-de-usuario/README.md#rf-bko-visao-001--buscar-usuário-ou-família) · capacidade `visao-do-usuario-e-da-familia` · matriz: [RF-BKO-VISAO-001](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-BKO-VISAO-001` | `65fa9c36fed0a823` | — |
| Cenário | `Busca por e-mail` | `a9c5a1e3a54e63b1` | — |
| Cenário | `Busca por nome` | `9f759a05743a2640` | — |
| Cenário | `Busca por identificador` | `35917f1b15f23b92` | — |
| Cenário | `Nada encontrado` | `7b9452caafb88fac` | — |
| Cenário | `Busca registrada sem o termo na telemetria` | `35cbf3cceea77a4c` | — |
| RN | `RN-BKO-VISAO-001` | `c310558ced6a0f34` | — |
| Contrato | `codigo/contratos/family/admin/queries/AdminSearchAccounts.v1.json` | `97160decc8285c16` | — |
| Tela | `backoffice/Busca` | `2a8912e30a57ce52` | — |
| Componente | `Avatar` | `6401c9f0d21fa338` | — |
| Componente | `Badge` | `ee6d5a9ea892e214` | — |
| Componente | `Banner` | `ccded58ba9b878c6` | — |
| Componente | `Chip` | `7b4bc821aeb40fc0` | — |
| Componente | `DataTable` | `37cd167958beaa19` | — |
| Componente | `EmptyState` | `e81b481a75b072a7` | — |
| Componente | `Field` | `d52ff7b13a7cc200` | — |
| Componente | `NavigationRail` | `6018bfc482d1154d` | — |
| Fluxo | `backoffice/01-atender-suporte` | `03634ee6ec36aab4` | — |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-BKO-VISAO-001` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Busca por e-mail | id-fam, ali, sau, admin |  |  |  |  |  |
| C02 Busca por nome | id-fam, ali, sau, admin |  |  |  |  |  |
| C03 Busca por identificador | id-fam, ali, sau, admin |  |  |  |  |  |
| C04 Nada encontrado | id-fam, ali, sau, admin |  |  |  |  |  |
| C05 Busca registrada sem o termo na telemetria | id-fam, ali, sau, admin |  |  |  |  |  |
| C01 Busca por e-mail | id-fam | unitário | `codigo/servicos/servicos-cqrs/servico-identidade-familia/query-side/tests/rf-bko-visao-001.test.ts` | Local (Vitest) | E1 | passou |
| C02 Busca por nome | id-fam | unitário | `codigo/servicos/servicos-cqrs/servico-identidade-familia/query-side/tests/rf-bko-visao-001.test.ts` | Local (Vitest) | E1 | passou |
| C03 Busca por identificador | id-fam | unitário | `codigo/servicos/servicos-cqrs/servico-identidade-familia/query-side/tests/rf-bko-visao-001.test.ts` | Local (Vitest) | E1 | passou |
| C04 Nada encontrado | id-fam | unitário | `codigo/servicos/servicos-cqrs/servico-identidade-familia/query-side/tests/rf-bko-visao-001.test.ts` | Local (Vitest) | E2 | passou |
| C05 Busca registrada sem o termo na telemetria | id-fam | unitário | `codigo/servicos/servicos-cqrs/servico-identidade-familia/query-side/tests/rf-bko-api-002.test.ts` | Local (Vitest) | E2 | passou |
| C01 Busca por e-mail | admin | mockado | `codigo/apps/web-admin-app/tests/users-families.test.tsx` | Local (Vitest) | E3 | passou |
| C02 Busca por nome | admin | mockado | `codigo/apps/web-admin-app/tests/users-families.test.tsx` | Local (Vitest) | E3 | passou |
| C03 Busca por identificador | admin | mockado | `codigo/apps/web-admin-app/tests/users-families.test.tsx` | Local (Vitest) | E3 | passou |
| C04 Nada encontrado | admin | mockado | `codigo/apps/web-admin-app/tests/users-families.test.tsx` | Local (Vitest) | E3 | passou |
| C05 Busca registrada sem o termo na telemetria | admin | mockado | `codigo/apps/web-admin-app/tests/users-families.test.tsx` | Local (Vitest) | E3 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-24 | `94ea1335a` | Local (Vitest) | passou | PR do serviço da busca e das fichas; anexos em `06-qualidade/auditorias-de-desenvolvimento/05-backoffice/_local/` |
| E2 | 2026-12-24 | `a7d74a89d` | Local (Vitest) | passou | PR do serviço da busca e das fichas; anexos em `06-qualidade/auditorias-de-desenvolvimento/05-backoffice/_local/` |
| E3 | 2026-12-24 | `c4bf648f6` | Local (Vitest) | passou | PR das telas da busca e das fichas; anexos em `06-qualidade/auditorias-de-desenvolvimento/05-backoffice/_local/` |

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
