---
id: VAL-RF-BKO-ACAO-002
status: rascunho
deriva_de: [01-requisitos-funcionais/05-backoffice/capacidades/acoes-de-familia/historias-de-usuario]
afeta: [servico-identidade-familia, web-admin-app, servico-notificacoes]
rf: RF-BKO-ACAO-002
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-31
---

# Validação — RF-BKO-ACAO-002 Bloquear e desbloquear família

Requisito: [RF-BKO-ACAO-002](../../../../01-requisitos-funcionais/05-backoffice/capacidades/acoes-de-familia/historias-de-usuario/README.md#rf-bko-acao-002--bloquear-e-desbloquear-família) · capacidade `acoes-de-familia` · matriz: [RF-BKO-ACAO-002](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-BKO-ACAO-002` | `612b4c4a37fa40e6` | — |
| Cenário | `Bloquear a família` | `7c85501c8b2bfd0b` | — |
| Cenário | `Desbloquear a família` | `81eb36f65b665839` | — |
| RN | `RN-BKO-ACAO-003` | `faa7f08fe4b9f8d3` | — |
| Contrato | `codigo/contratos/family/admin/commands/AdminBlockFamily.v1.json` | `418b8035b0aec3d2` | — |
| Contrato | `codigo/contratos/family/admin/commands/AdminUnblockFamily.v1.json` | `541f93f68387ff8f` | — |
| Tela | `backoffice/FichaFamilia` | `734932175d52b998` | — |
| Componente | `Avatar` | `6401c9f0d21fa338` | — |
| Componente | `Badge` | `ee6d5a9ea892e214` | — |
| Componente | `Banner` | `ccded58ba9b878c6` | — |
| Componente | `Button` | `14619664fcc3d575` | — |
| Componente | `Card` | `45548f5420e11dbb` | — |
| Componente | `DataTable` | `37cd167958beaa19` | — |
| Componente | `Field` | `d52ff7b13a7cc200` | — |
| Componente | `InlineConfirm` | `77a0f4211b0b008b` | — |
| Componente | `NavigationRail` | `6018bfc482d1154d` | — |
| Componente | `ProgressBar` | `0eee6fe36a1ffd6d` | — |
| Componente | `Sheet` | `3bc0c698c67722db` | — |
| Componente | `Snackbar` | `4043294fb5739ed8` | — |
| Fluxo | `backoffice/01-atender-suporte` | `03634ee6ec36aab4` | — |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-BKO-ACAO-002` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Bloquear a família | id-fam, admin |  |  |  |  |  |
| C02 Desbloquear a família | id-fam, admin |  |  |  |  |  |
| C01 Bloquear a família | id-fam | unitário | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-bko-acao-002.test.ts` | Local (Vitest) | E1 | passou |
| C01 Bloquear a família | id-fam | unitário | `codigo/servicos/servicos-cqrs/servico-identidade-familia/query-side/tests/rf-bko-acao.test.ts` | Local (Vitest) | E1 | passou |
| C02 Desbloquear a família | id-fam | unitário | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-bko-acao-002.test.ts` | Local (Vitest) | E1 | passou |
| C02 Desbloquear a família | id-fam | unitário | `codigo/servicos/servicos-cqrs/servico-identidade-familia/query-side/tests/rf-bko-acao.test.ts` | Local (Vitest) | E1 | passou |
| C01 Bloquear a família | ali | unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-bko-acao.test.ts` | Local (Vitest) | E2 | passou |
| C01 Bloquear a família | ali | unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/query-side/tests/rf-bko-acao.test.ts` | Local (Vitest) | E2 | passou |
| C01 Bloquear a família | sau | unitário | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-bko-acao.test.ts` | Local (Vitest) | E2 | passou |
| C01 Bloquear a família | tar | unitário | `codigo/servicos/servicos-cqrs/servico-tarefas-e-calendario/command-side/tests/rf-bko-acao.test.ts` | Local (Vitest) | E2 | passou |
| C01 Bloquear a família | sau | unitário | `codigo/servicos/servicos-cqrs/servico-saude/query-side/tests/rf-bko-acao.test.ts` | Local (Vitest) | E2 | passou |
| C01 Bloquear a família | tar | unitário | `codigo/servicos/servicos-cqrs/servico-tarefas-e-calendario/query-side/tests/rf-bko-acao.test.ts` | Local (Vitest) | E2 | passou |
| C02 Desbloquear a família | ali | unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/query-side/tests/rf-bko-acao.test.ts` | Local (Vitest) | E2 | passou |
| C02 Desbloquear a família | sau | unitário | `codigo/servicos/servicos-cqrs/servico-saude/query-side/tests/rf-bko-acao.test.ts` | Local (Vitest) | E2 | passou |
| C02 Desbloquear a família | tar | unitário | `codigo/servicos/servicos-cqrs/servico-tarefas-e-calendario/query-side/tests/rf-bko-acao.test.ts` | Local (Vitest) | E2 | passou |
| C01 Bloquear a família | notif | unitário | `codigo/servicos/servicos-cqrs/servico-notificacoes/command-side/tests/delivery.test.ts` | Local (Vitest) | E3 | passou |
| C01 Bloquear a família | notif | unitário | `codigo/servicos/servicos-cqrs/servico-notificacoes/query-side/tests/http.test.ts` | Local (Vitest) | E3 | passou |
| C02 Desbloquear a família | notif | unitário | `codigo/servicos/servicos-cqrs/servico-notificacoes/command-side/tests/delivery.test.ts` | Local (Vitest) | E3 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-24 | `650bf703a` | Local (Vitest) | passou | PR do serviço de bloqueio e sessões; anexos em `06-qualidade/auditorias-de-desenvolvimento/05-backoffice/_local/` |
| E2 | 2026-12-24 | `b3ff11c2` | Local (Vitest) | passou | PR da recusa na alimentação, na saúde e nas tarefas; anexos em `06-qualidade/auditorias-de-desenvolvimento/05-backoffice/_local/` |
| E3 | 2026-12-31 | `a53470493` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#1111; anexos em `06-qualidade/auditorias-de-desenvolvimento/08-tarefas-e-calendario/_local/` |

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

- Alimentação, saúde e tarefas recusam pelo diretório da família, assim que o evento chega; o assistente recusa porque lê a pessoa no serviço de identidade a cada mensagem (DEC-1484).
