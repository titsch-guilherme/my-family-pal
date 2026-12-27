---
id: VAL-RF-BKO-VISAO-005
status: rascunho
deriva_de: [01-requisitos-funcionais/05-backoffice/capacidades/visao-do-usuario-e-da-familia/historias-de-usuario]
afeta: [servico-identidade-familia, servico-alimentacao, servico-saude, web-admin-app]
rf: RF-BKO-VISAO-005
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-24
---

# Validação — RF-BKO-VISAO-005 Revelar dado sensível com motivo

Requisito: [RF-BKO-VISAO-005](../../../../01-requisitos-funcionais/05-backoffice/capacidades/visao-do-usuario-e-da-familia/historias-de-usuario/README.md#rf-bko-visao-005--revelar-dado-sensível-com-motivo) · capacidade `visao-do-usuario-e-da-familia` · matriz: [RF-BKO-VISAO-005](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-BKO-VISAO-005` | `0337de63d6eb3ecc` | — |
| Cenário | `Revelar` | `18f7c1fd4f7ea166` | — |
| Cenário | `Dependente` | `6253514e207ad7dc` | — |
| Cenário | `Papel Leitura` | `ccc8f77e5e8e0831` | — |
| Cenário | `Prazo vencido` | `64d2742d8029a024` | — |
| RN | `RN-BKO-VISAO-005` | `bb194920c6879128` | — |
| Contrato | `codigo/contratos/family/admin/commands/AdminRevealSensitiveData.v1.json` | `b37f136692e5b177` | — |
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

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-BKO-VISAO-005` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Revelar | id-fam, ali, sau, admin |  |  |  |  |  |
| C02 Dependente | id-fam, ali, sau, admin |  |  |  |  |  |
| C03 Papel Leitura | id-fam, ali, sau, admin |  |  |  |  |  |
| C04 Prazo vencido | id-fam, ali, sau, admin |  |  |  |  |  |
| C01 Revelar | id-fam | unitário | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-bko-visao-005.test.ts` | Local (Vitest) | E1 | passou |
| C02 Dependente | id-fam | unitário | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-bko-visao-005.test.ts` | Local (Vitest) | E1 | passou |
| C03 Papel Leitura | id-fam | N/A | N/A — quem lê o contrato e recusa o papel é o `@mfp/admin-kit`; o botão é do painel (`admin`) | — | — | N/A |
| C04 Prazo vencido | id-fam | N/A | N/A — a identidade grava o prazo; quem volta a esconder são a alimentação e a saúde | — | — | N/A |
| C01 Revelar | ali | mockado | `codigo/servicos/servicos-cqrs/servico-alimentacao/query-side/tests/rf-bko-visao-004.test.ts` | Local (Vitest) | E1 | passou |
| C02 Dependente | ali | mockado | `codigo/servicos/servicos-cqrs/servico-alimentacao/query-side/tests/rf-bko-visao-004.test.ts` | Local (Vitest) | E1 | passou |
| C03 Papel Leitura | ali | mockado | `codigo/servicos/servicos-cqrs/servico-alimentacao/query-side/tests/rf-bko-visao-004.test.ts` | Local (Vitest) | E1 | passou |
| C04 Prazo vencido | ali | mockado | `codigo/servicos/servicos-cqrs/servico-alimentacao/query-side/tests/rf-bko-visao-004.test.ts` | Local (Vitest) | E1 | passou |
| C01 Revelar | sau | mockado | `codigo/servicos/servicos-cqrs/servico-saude/query-side/tests/rf-bko-visao-004.test.ts` | Local (Vitest) | E1 | passou |
| C02 Dependente | sau | mockado | `codigo/servicos/servicos-cqrs/servico-saude/query-side/tests/rf-bko-visao-004.test.ts` | Local (Vitest) | E1 | passou |
| C03 Papel Leitura | sau | mockado | `codigo/servicos/servicos-cqrs/servico-saude/query-side/tests/rf-bko-visao-004.test.ts` | Local (Vitest) | E1 | passou |
| C04 Prazo vencido | sau | mockado | `codigo/servicos/servicos-cqrs/servico-saude/query-side/tests/rf-bko-visao-004.test.ts` | Local (Vitest) | E1 | passou |
| C01 Revelar | ali | unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/query-side/tests/rf-bko-visao-005.test.ts` | Local (Vitest) | E1 | passou |
| C02 Dependente | ali | unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/query-side/tests/rf-bko-visao-005.test.ts` | Local (Vitest) | E1 | passou |
| C01 Revelar | sau | unitário | `codigo/servicos/servicos-cqrs/servico-saude/query-side/tests/rf-bko-visao-005.test.ts` | Local (Vitest) | E1 | passou |
| C02 Dependente | sau | unitário | `codigo/servicos/servicos-cqrs/servico-saude/query-side/tests/rf-bko-visao-005.test.ts` | Local (Vitest) | E1 | passou |
| C01 Revelar | admin | mockado | `codigo/apps/web-admin-app/tests/users-families.test.tsx` | Local (Vitest) | E4 | passou |
| C02 Dependente | admin | mockado | `codigo/apps/web-admin-app/tests/users-families.test.tsx` | Local (Vitest) | E4 | passou |
| C03 Papel Leitura | admin | mockado | `codigo/apps/web-admin-app/tests/users-families.test.tsx` | Local (Vitest) | E4 | passou |
| C04 Prazo vencido | admin | mockado | `codigo/apps/web-admin-app/tests/users-families.test.tsx` | Local (Vitest) | E4 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-24 | `54147aae4` | Local (Vitest) | passou | PR do serviço do revelar e dos dados do membro; anexos em `06-qualidade/auditorias-de-desenvolvimento/05-backoffice/_local/` |
| E2 | 2026-12-25 | `bd8a539d7` | Local (Vitest) | passou | PR das telas do revelar, dos dados do membro e da linha do tempo; anexos em `06-qualidade/auditorias-de-desenvolvimento/05-backoffice/_local/` |
| E3 | 2026-12-25 | `bb4aea2be` | Local (Vitest) | passou | PR do prazo do dado revelado; anexos em `06-qualidade/auditorias-de-desenvolvimento/05-backoffice/_local/` |
| E4 | 2026-12-25 | `56629f0dc` | Local (Vitest) | passou | PR das correções das fichas e da perda de acesso no painel; anexos em `06-qualidade/auditorias-de-desenvolvimento/05-backoffice/_local/` |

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
