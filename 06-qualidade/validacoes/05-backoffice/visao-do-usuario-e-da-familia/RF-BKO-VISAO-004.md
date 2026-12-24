---
id: VAL-RF-BKO-VISAO-004
status: rascunho
deriva_de: [01-requisitos-funcionais/05-backoffice/capacidades/visao-do-usuario-e-da-familia/historias-de-usuario]
afeta: [servico-identidade-familia, servico-alimentacao, servico-saude, web-admin-app]
rf: RF-BKO-VISAO-004
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-24
---

# Validação — RF-BKO-VISAO-004 Dados do membro em cada módulo

Requisito: [RF-BKO-VISAO-004](../../../../01-requisitos-funcionais/05-backoffice/capacidades/visao-do-usuario-e-da-familia/historias-de-usuario/README.md#rf-bko-visao-004--dados-do-membro-em-cada-módulo) · capacidade `visao-do-usuario-e-da-familia` · matriz: [RF-BKO-VISAO-004](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-BKO-VISAO-004` | `d6363c75ba04990e` | — |
| Cenário | `Alimentação da família` | `84aa97d52907e971` | — |
| Cenário | `Dados de saúde escondidos` | `bc5a81b3bab2a137` | — |
| Cenário | `Saúde e exercícios` | `1cb2a732b16e1cf0` | — |
| Cenário | `Só leitura` | `be9f020027d45229` | — |
| Cenário | `Conteúdo de conversa nunca aparece` | `e6f553d525bbac93` | — |
| RN | `RN-BKO-VISAO-004` | `ee1bd1f09528fc2f` | — |
| RN | `RN-BKO-VISAO-005` | `bb194920c6879128` | — |
| Contrato | `codigo/contratos/health/admin/queries/AdminGetMemberData.v1.json` | `dbfbbd88f5ab1e26` | — |
| Contrato | `codigo/contratos/nutrition/admin/queries/AdminGetMemberData.v1.json` | `169321dfc90a749b` | — |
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

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-BKO-VISAO-004` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Alimentação da família | id-fam, ali, sau, admin |  |  |  |  |  |
| C02 Dados de saúde escondidos | id-fam, ali, sau, admin |  |  |  |  |  |
| C03 Saúde e exercícios | id-fam, ali, sau, admin |  |  |  |  |  |
| C04 Só leitura | id-fam, ali, sau, admin |  |  |  |  |  |
| C05 Conteúdo de conversa nunca aparece | id-fam, ali, sau, admin |  |  |  |  |  |
| C01 Alimentação da família | ali | mockado | `codigo/servicos/servicos-cqrs/servico-alimentacao/query-side/tests/rf-bko-visao-004.test.ts` | Local (Vitest) | E1 | passou |
| C01 Alimentação da família | sau | N/A | N/A — dado da alimentação | — | — | N/A |
| C01 Alimentação da família | id-fam | N/A | N/A — dado da alimentação | — | — | N/A |
| C02 Dados de saúde escondidos | ali | mockado | `codigo/servicos/servicos-cqrs/servico-alimentacao/query-side/tests/rf-bko-visao-004.test.ts` | Local (Vitest) | E1 | passou |
| C02 Dados de saúde escondidos | sau | mockado | `codigo/servicos/servicos-cqrs/servico-saude/query-side/tests/rf-bko-visao-004.test.ts` | Local (Vitest) | E1 | passou |
| C02 Dados de saúde escondidos | id-fam | unitário | `codigo/servicos/servicos-cqrs/servico-identidade-familia/query-side/tests/rf-bko-visao-002-003.test.ts` | Local (Vitest) | E1 | passou |
| C02 Dados de saúde escondidos | ali | unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/query-side/tests/rf-bko-visao-005.test.ts` | Local (Vitest) | E1 | passou |
| C02 Dados de saúde escondidos | sau | unitário | `codigo/servicos/servicos-cqrs/servico-saude/query-side/tests/rf-bko-visao-005.test.ts` | Local (Vitest) | E1 | passou |
| C03 Saúde e exercícios | sau | mockado | `codigo/servicos/servicos-cqrs/servico-saude/query-side/tests/rf-bko-visao-004.test.ts` | Local (Vitest) | E1 | passou |
| C03 Saúde e exercícios | ali | N/A | N/A — dado da saúde | — | — | N/A |
| C03 Saúde e exercícios | id-fam | N/A | N/A — dado da saúde | — | — | N/A |
| C04 Só leitura | id-fam | N/A | N/A — a consulta não altera nada; a ausência de campos é do painel (`admin`) | — | — | N/A |
| C04 Só leitura | ali | N/A | N/A — a consulta não altera nada; a ausência de campos é do painel (`admin`) | — | — | N/A |
| C04 Só leitura | sau | N/A | N/A — a consulta não altera nada; a ausência de campos é do painel (`admin`) | — | — | N/A |
| C05 Conteúdo de conversa nunca aparece | ali | mockado | `codigo/servicos/servicos-cqrs/servico-alimentacao/query-side/tests/rf-bko-visao-004.test.ts` | Local (Vitest) | E1 | passou |
| C05 Conteúdo de conversa nunca aparece | sau | mockado | `codigo/servicos/servicos-cqrs/servico-saude/query-side/tests/rf-bko-visao-004.test.ts` | Local (Vitest) | E1 | passou |
| C05 Conteúdo de conversa nunca aparece | id-fam | N/A | N/A — a identidade não guarda conversa | — | — | N/A |
| C01 Alimentação da família | admin | mockado | `codigo/apps/web-admin-app/tests/users-families.test.tsx` | Local (Vitest) | E2 | passou |
| C02 Dados de saúde escondidos | admin | mockado | `codigo/apps/web-admin-app/tests/users-families.test.tsx` | Local (Vitest) | E2 | passou |
| C03 Saúde e exercícios | admin | mockado | `codigo/apps/web-admin-app/tests/users-families.test.tsx` | Local (Vitest) | E2 | passou |
| C04 Só leitura | admin | mockado | `codigo/apps/web-admin-app/tests/users-families.test.tsx` | Local (Vitest) | E2 | passou |
| C05 Conteúdo de conversa nunca aparece | admin | mockado | `codigo/apps/web-admin-app/tests/users-families.test.tsx` | Local (Vitest) | E2 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-24 | `54147aae4` | Local (Vitest) | passou | PR do serviço do revelar e dos dados do membro; anexos em `06-qualidade/auditorias-de-desenvolvimento/05-backoffice/_local/` |
| E2 | 2026-12-24 | `1a4839f7b` | Local (Vitest) | passou | PR das telas do revelar, dos dados do membro e da linha do tempo; anexos em `06-qualidade/auditorias-de-desenvolvimento/05-backoffice/_local/` |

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
