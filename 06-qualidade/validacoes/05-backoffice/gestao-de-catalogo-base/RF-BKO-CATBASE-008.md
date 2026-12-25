---
id: VAL-RF-BKO-CATBASE-008
status: rascunho
deriva_de: [01-requisitos-funcionais/05-backoffice/capacidades/gestao-de-catalogo-base/historias-de-usuario]
afeta: [servico-alimentacao, web-admin-app]
rf: RF-BKO-CATBASE-008
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-24
---

# Validação — RF-BKO-CATBASE-008 Histórico do item e dos lotes

Requisito: [RF-BKO-CATBASE-008](../../../../01-requisitos-funcionais/05-backoffice/capacidades/gestao-de-catalogo-base/historias-de-usuario/README.md#rf-bko-catbase-008--histórico-do-item-e-dos-lotes) · capacidade `gestao-de-catalogo-base` · matriz: [RF-BKO-CATBASE-008](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-BKO-CATBASE-008` | `db82644911b9426b` | — |
| Cenário | `Histórico do item` | `d2f123aeb703ca39` | — |
| Cenário | `Lista de lotes` | `3ebca45fe2afc8d5` | — |
| RN | `RN-BKO-CATBASE-008` | `66c869de93df35f9` | — |
| Contrato | `codigo/contratos/nutrition/admin/queries/AdminGetBaseFood.v1.json` | `2b4226e8c897bb6c` | — |
| Contrato | `codigo/contratos/nutrition/admin/queries/AdminGetCatalogBatch.v1.json` | `b18c4d70286e0880` | — |
| Contrato | `codigo/contratos/nutrition/admin/queries/AdminListCatalogBatches.v1.json` | `d605a1e46ad0ba4b` | — |
| Contrato | `codigo/contratos/nutrition/admin/commands/AdminUpdateBaseFood.v1.json` | `a4de2eb31ba4616d` | — |
| Tela | `backoffice/Catalogo` | `002b982165b48090` | — |
| Tela | `backoffice/Lotes` | `e1c189787c351640` | — |
| Componente | `Avatar` | `6401c9f0d21fa338` | — |
| Componente | `Badge` | `ee6d5a9ea892e214` | — |
| Componente | `Banner` | `ccded58ba9b878c6` | — |
| Componente | `Button` | `14619664fcc3d575` | — |
| Componente | `Card` | `45548f5420e11dbb` | — |
| Componente | `Checkbox` | `ea5728feccf3b51b` | — |
| Componente | `Chip` | `7b4bc821aeb40fc0` | — |
| Componente | `DataTable` | `37cd167958beaa19` | — |
| Componente | `Field` | `d52ff7b13a7cc200` | — |
| Componente | `InlineConfirm` | `77a0f4211b0b008b` | — |
| Componente | `NavigationRail` | `6018bfc482d1154d` | — |
| Componente | `ProgressBar` | `0eee6fe36a1ffd6d` | — |
| Componente | `SegmentedControl` | `7abe6fd2d73d2460` | — |
| Componente | `Sheet` | `3bc0c698c67722db` | — |
| Componente | `Snackbar` | `4043294fb5739ed8` | — |
| Componente | `StatGroup` | `cc5cce7564c42049` | — |
| Fluxo | `backoffice/02-lote-do-catalogo` | `37b4080fe8225c20` | — |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-BKO-CATBASE-008` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Histórico do item | ali | mockado | `codigo/servicos/servicos-cqrs/servico-alimentacao/query-side/tests/rf-bko-catbase-008.test.ts` | Local (Vitest) | E3 | passou |
| C01 Histórico do item | admin | mockado | `codigo/apps/web-admin-app/tests/base-catalog.test.tsx` | Local (Vitest) | E4 | passou |
| C01 Histórico do item | admin | screenshot (Chromium, captura `bko-catalogo-lista`) | `06-qualidade/auditorias-de-desenvolvimento/05-backoffice/roteiro-de-captura.json` | Local (Chromium) | E4 | passou |
| C01 Histórico do item | admin | E2E (Playwright contra dev, conta de teste) | `codigo/e2e-web/journeys/05-backoffice/07-cuidar-do-catalogo-base.spec.mjs` | dev | E6 | passou |
| C02 Lista de lotes | ali | mockado | `codigo/servicos/servicos-cqrs/servico-alimentacao/query-side/tests/rf-bko-catbase-lotes.test.ts` | Local (Vitest) | E2 | passou |
| C02 Lista de lotes | admin | mockado | `codigo/apps/web-admin-app/tests/catalog-batches.test.tsx` | Local (Vitest) | E5 | passou |
| C02 Lista de lotes | admin | screenshot (Chromium, captura `bko-lotes-lista`) | `06-qualidade/auditorias-de-desenvolvimento/05-backoffice/roteiro-de-captura.json` | Local (Chromium) | E5 | passou |
| C02 Lista de lotes | admin | E2E (Playwright contra dev, conta de teste) | `codigo/e2e-web/journeys/05-backoffice/07-cuidar-do-catalogo-base.spec.mjs` | dev | E6 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-24 | `e86b63d31` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#597; anexos em `06-qualidade/auditorias-de-desenvolvimento/05-backoffice/_local/` |
| E2 | 2026-12-24 | `1a22a388b` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#621; anexos em `06-qualidade/auditorias-de-desenvolvimento/05-backoffice/_local/` |
| E3 | 2026-12-24 | `084e8b956` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#628; anexos em `06-qualidade/auditorias-de-desenvolvimento/05-backoffice/_local/` |
| E4 | 2026-12-25 | `60572771a` | Local (Vitest e Chromium) | passou | PR titsch-guilherme/my-family-pal#678; anexos em `06-qualidade/auditorias-de-desenvolvimento/05-backoffice/_local/` |
| E5 | 2026-12-25 | `54f6d5864` | Local (Vitest e Chromium) | passou | PR titsch-guilherme/my-family-pal#706; anexos em `06-qualidade/auditorias-de-desenvolvimento/05-backoffice/_local/` |
| E6 | 2026-12-25 | `923949336` | dev (Playwright, Chromium) | passou | PR titsch-guilherme/my-family-pal#PENDENTE: jornada `07-cuidar-do-catalogo-base`, com o PR 718 publicado; cobre C01, C02 |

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

O serviço prova o histórico do item e a lista de lotes (linhas `ali`). A tela prova o lado dela com a API simulada e com as capturas (linhas `admin`).
