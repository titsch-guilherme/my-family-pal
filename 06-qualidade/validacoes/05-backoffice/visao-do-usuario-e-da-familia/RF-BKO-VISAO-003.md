---
id: VAL-RF-BKO-VISAO-003
status: rascunho
deriva_de: [01-requisitos-funcionais/05-backoffice/capacidades/visao-do-usuario-e-da-familia/historias-de-usuario]
afeta: [servico-identidade-familia, servico-alimentacao, servico-saude, web-admin-app]
rf: RF-BKO-VISAO-003
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-24
---

# Validação — RF-BKO-VISAO-003 Ficha da família

Requisito: [RF-BKO-VISAO-003](../../../../01-requisitos-funcionais/05-backoffice/capacidades/visao-do-usuario-e-da-familia/historias-de-usuario/README.md#rf-bko-visao-003--ficha-da-família) · capacidade `visao-do-usuario-e-da-familia` · matriz: [RF-BKO-VISAO-003](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-BKO-VISAO-003` | `6a08b0a4c242693d` | — |
| Cenário | `Ficha` | `1fe230d9434389eb` | — |
| Cenário | `Dependente sem dado sensível à vista` | `c83ec6cc537f7630` | — |
| Cenário | `Família sem administrador ativo` | `427ac11cdbd4280d` | — |
| RN | `RN-BKO-VISAO-002` | `c961b19fc4887b60` | — |
| RN | `RN-BKO-VISAO-004` | `ee1bd1f09528fc2f` | — |
| Contrato | `codigo/contratos/family/admin/queries/AdminGetFamily.v1.json` | `ff9af9b99ce8adbe` | — |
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

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-BKO-VISAO-003` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Ficha | id-fam, ali, sau, admin |  |  |  |  |  |
| C02 Dependente sem dado sensível à vista | id-fam, ali, sau, admin |  |  |  |  |  |
| C03 Família sem administrador ativo | id-fam, ali, sau, admin |  |  |  |  |  |
| C01 Ficha | id-fam | unitário | `codigo/servicos/servicos-cqrs/servico-identidade-familia/query-side/tests/rf-bko-visao-002-003.test.ts` | Local (Vitest) | E1 | passou |
| C03 Família sem administrador ativo | id-fam | unitário | `codigo/servicos/servicos-cqrs/servico-identidade-familia/query-side/tests/rf-bko-visao-002-003.test.ts` | Local (Vitest) | E1 | passou |
| C02 Dependente sem dado sensível à vista | id-fam | unitário | `codigo/servicos/servicos-cqrs/servico-identidade-familia/query-side/tests/rf-bko-visao-002-003.test.ts` | Local (Vitest) | E2 | passou |
| C01 Ficha | admin | mockado | `codigo/apps/web-admin-app/tests/users-families.test.tsx` | Local (Vitest) | E3 | passou |
| C02 Dependente sem dado sensível à vista | admin | mockado | `codigo/apps/web-admin-app/tests/users-families.test.tsx` | Local (Vitest) | E3 | passou |
| C03 Família sem administrador ativo | admin | mockado | `codigo/apps/web-admin-app/tests/users-families.test.tsx` | Local (Vitest) | E3 | passou |
| C01 Ficha | ali | N/A | N/A — a ficha é da identidade; os dados do módulo são do `RF-BKO-VISAO-004` | — | — | N/A |
| C01 Ficha | sau | N/A | N/A — a ficha é da identidade; os dados do módulo são do `RF-BKO-VISAO-004` | — | — | N/A |
| C02 Dependente sem dado sensível à vista | ali | N/A | N/A — a ficha é da identidade; os dados do módulo são do `RF-BKO-VISAO-004` | — | — | N/A |
| C02 Dependente sem dado sensível à vista | sau | N/A | N/A — a ficha é da identidade; os dados do módulo são do `RF-BKO-VISAO-004` | — | — | N/A |
| C03 Família sem administrador ativo | ali | N/A | N/A — a ficha é da identidade; os dados do módulo são do `RF-BKO-VISAO-004` | — | — | N/A |
| C03 Família sem administrador ativo | sau | N/A | N/A — a ficha é da identidade; os dados do módulo são do `RF-BKO-VISAO-004` | — | — | N/A |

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
