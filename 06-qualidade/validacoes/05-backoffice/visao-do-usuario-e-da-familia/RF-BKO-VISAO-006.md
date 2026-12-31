---
id: VAL-RF-BKO-VISAO-006
status: rascunho
deriva_de: [01-requisitos-funcionais/05-backoffice/capacidades/visao-do-usuario-e-da-familia/historias-de-usuario]
afeta: [servico-identidade-familia, servico-alimentacao, servico-saude, web-admin-app]
rf: RF-BKO-VISAO-006
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-24
---

# Validação — RF-BKO-VISAO-006 Linha do tempo da conta e da família

Requisito: [RF-BKO-VISAO-006](../../../../01-requisitos-funcionais/05-backoffice/capacidades/visao-do-usuario-e-da-familia/historias-de-usuario/README.md#rf-bko-visao-006--linha-do-tempo-da-conta-e-da-família) · capacidade `visao-do-usuario-e-da-familia` · matriz: [RF-BKO-VISAO-006](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-BKO-VISAO-006` | `28c1f127053e7ead` | — |
| Cenário | `Eventos da família` | `8feb76e08e77a908` | — |
| Cenário | `Ações da equipe` | `15a3eb8972138797` | — |
| Cenário | `Filtro` | `472e49dc195f8397` | — |
| Cenário | `Sem conteúdo sensível` | `5bb4f8c7ee6571e4` | — |
| RN | `RN-BKO-VISAO-006` | `c40daf7a78f7f754` | — |
| Contrato | `codigo/contratos/family/admin/queries/AdminGetFamilyTimeline.v1.json` | `d2f182949f4a61fa` | — |
| Tela | `backoffice/FichaFamilia` | `f73e207e3e4e060e` | — |
| Tela | `backoffice/FichaUsuario` | `b81ded374c2d4230` | — |
| Componente | `Avatar` | `6401c9f0d21fa338` | — |
| Componente | `Badge` | `ee6d5a9ea892e214` | — |
| Componente | `Banner` | `ccded58ba9b878c6` | — |
| Componente | `Button` | `14619664fcc3d575` | — |
| Componente | `Card` | `45548f5420e11dbb` | — |
| Componente | `Chip` | `7b4bc821aeb40fc0` | — |
| Componente | `DataTable` | `37cd167958beaa19` | — |
| Componente | `Field` | `d52ff7b13a7cc200` | — |
| Componente | `InlineConfirm` | `77a0f4211b0b008b` | — |
| Componente | `NavigationRail` | `6018bfc482d1154d` | — |
| Componente | `ProgressBar` | `0eee6fe36a1ffd6d` | — |
| Componente | `SegmentedControl` | `7abe6fd2d73d2460` | — |
| Componente | `Sheet` | `3bc0c698c67722db` | — |
| Componente | `Snackbar` | `4043294fb5739ed8` | — |
| Fluxo | `backoffice/01-atender-suporte` | `03634ee6ec36aab4` | — |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-BKO-VISAO-006` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Eventos da família | id-fam, ali, sau, admin |  |  |  |  |  |
| C02 Ações da equipe | id-fam, ali, sau, admin |  |  |  |  |  |
| C03 Filtro | id-fam, ali, sau, admin |  |  |  |  |  |
| C04 Sem conteúdo sensível | id-fam, ali, sau, admin |  |  |  |  |  |
| C01 Eventos da família | id-fam | unitário | `codigo/servicos/servicos-cqrs/servico-identidade-familia/query-side/tests/rf-bko-visao-006.test.ts` | Local (Vitest) | E6 | passou |
| C02 Ações da equipe | id-fam | unitário | `codigo/servicos/servicos-cqrs/servico-identidade-familia/query-side/tests/rf-bko-visao-006.test.ts` | Local (Vitest) | E6 | passou |
| C03 Filtro | id-fam | unitário | `codigo/servicos/servicos-cqrs/servico-identidade-familia/query-side/tests/rf-bko-visao-006.test.ts` | Local (Vitest) | E6 | passou |
| C04 Sem conteúdo sensível | id-fam | unitário | `codigo/servicos/servicos-cqrs/servico-identidade-familia/query-side/tests/rf-bko-visao-006.test.ts` | Local (Vitest) | E6 | passou |
| C01 Eventos da família | id-fam | unitário | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-bko-visao-006.test.ts` | Local (Vitest) | E6 | passou |
| C02 Ações da equipe | id-fam | unitário | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-bko-visao-006.test.ts` | Local (Vitest) | E6 | passou |
| C01 Eventos da família | ali | unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-bko-visao-006.test.ts` | Local (Vitest) | E1 | passou |
| C01 Eventos da família | sau | unitário | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-bko-visao-006.test.ts` | Local (Vitest) | E1 | passou |
| C02 Ações da equipe | ali | N/A | N/A — a linha do tempo é da identidade; o serviço só diz no evento o que houve e quem fez | — | — | N/A |
| C02 Ações da equipe | sau | N/A | N/A — a linha do tempo é da identidade; o serviço só diz no evento o que houve e quem fez | — | — | N/A |
| C03 Filtro | ali | unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-bko-visao-006.test.ts` | Local (Vitest) | E1 | passou |
| C03 Filtro | sau | unitário | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-bko-visao-006.test.ts` | Local (Vitest) | E1 | passou |
| C04 Sem conteúdo sensível | ali | unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-bko-visao-006.test.ts` | Local (Vitest) | E1 | passou |
| C04 Sem conteúdo sensível | sau | unitário | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-bko-visao-006.test.ts` | Local (Vitest) | E1 | passou |
| C01 Eventos da família | admin | mockado | `codigo/apps/web-admin-app/tests/users-families.test.tsx` | Local (Vitest) | E6 | passou |
| C02 Ações da equipe | admin | mockado | `codigo/apps/web-admin-app/tests/users-families.test.tsx` | Local (Vitest) | E6 | passou |
| C03 Filtro | admin | mockado | `codigo/apps/web-admin-app/tests/users-families.test.tsx` | Local (Vitest) | E6 | passou |
| C04 Sem conteúdo sensível | admin | mockado | `codigo/apps/web-admin-app/tests/users-families.test.tsx` | Local (Vitest) | E6 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-25 | `841ae3b10` | Local (Vitest) | passou | PR do serviço da linha do tempo; anexos em `06-qualidade/auditorias-de-desenvolvimento/05-backoffice/_local/` |
| E2 | 2026-12-25 | `bd8a539d7` | Local (Vitest) | passou | PR das telas do revelar, dos dados do membro e da linha do tempo; anexos em `06-qualidade/auditorias-de-desenvolvimento/05-backoffice/_local/` |
| E3 | 2026-12-25 | `92fa0b2f7` | Local (Vitest) | passou | PR dos ajustes do serviço da linha do tempo; anexos em `06-qualidade/auditorias-de-desenvolvimento/05-backoffice/_local/` |
| E4 | 2026-12-25 | `6f2b40576` | Local (Vitest) | passou | PR do login na linha do tempo de conta excluída; anexos em `06-qualidade/auditorias-de-desenvolvimento/05-backoffice/_local/` |
| E5 | 2026-12-25 | `56629f0dc` | Local (Vitest) | passou | PR das correções das fichas e da perda de acesso no painel; anexos em `06-qualidade/auditorias-de-desenvolvimento/05-backoffice/_local/` |
| E6 | 2026-12-31 | `8d71f5478f` | Local (Vitest e Chromium, nuvem) | passou | [PR 1096](https://github.com/titsch-guilherme/my-family-pal/pull/1096); web-admin-app 284; identidade-familia: command-side 310 e query-side 206, sem falha; o cardápio descartado entra na linha do tempo (r55) |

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
