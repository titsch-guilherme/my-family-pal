---
id: VAL-RF-BKO-CATBASE-002
status: rascunho
deriva_de: [01-requisitos-funcionais/05-backoffice/capacidades/gestao-de-catalogo-base/historias-de-usuario]
afeta: [servico-alimentacao, web-admin-app]
rf: RF-BKO-CATBASE-002
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-25
---

# Validação — RF-BKO-CATBASE-002 Enviar um lote e ver a prévia

Requisito: [RF-BKO-CATBASE-002](../../../../01-requisitos-funcionais/05-backoffice/capacidades/gestao-de-catalogo-base/historias-de-usuario/README.md#rf-bko-catbase-002--enviar-um-lote-e-ver-a-prévia) · capacidade `gestao-de-catalogo-base` · matriz: [RF-BKO-CATBASE-002](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-BKO-CATBASE-002` | `466efbaf1efb8f3f` | — |
| Cenário | `Prévia` | `0f0e6c25093e36f6` | — |
| Cenário | `Antes e depois` | `a2df30645cf8f58d` | — |
| Cenário | `Nada muda na prévia` | `c479e72d6cbae372` | — |
| Cenário | `Arquivo grande demais` | `334f2757e74945d3` | — |
| Cenário | `Fora do modelo` | `8ed7ed41059d1c68` | — |
| RN | `RN-BKO-CATBASE-002` | `5c186ecbe5dbed13` | — |
| RN | `RN-BKO-CATBASE-003` | `ef49647057ce82e3` | — |
| RN | `RN-BKO-CATBASE-006` | `dfe8a861a32f7106` | — |
| Contrato | `codigo/contratos/nutrition/admin/commands/AdminCreateCatalogBatchUpload.v1.json` | `9bc1757d424a7dbc` | — |
| Contrato | `codigo/contratos/nutrition/admin/queries/AdminGetCatalogBatch.v1.json` | `6c0d910a1630c9d3` | — |
| Contrato | `codigo/contratos/nutrition/admin/commands/AdminSubmitCatalogBatch.v1.json` | `e07bbdb82a9d28f9` | — |
| Tela | `backoffice/Lotes` | `e1c189787c351640` | — |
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
| Componente | `Snackbar` | `4043294fb5739ed8` | — |
| Componente | `StatGroup` | `cc5cce7564c42049` | — |
| Fluxo | `backoffice/02-lote-do-catalogo` | `37b4080fe8225c20` | — |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-BKO-CATBASE-002` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Prévia | ali | unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-bko-catbase-lotes.test.ts` | Local (Vitest) | E1 | passou |
| C01 Prévia | admin | mockado | `codigo/apps/web-admin-app/tests/catalog-batches.test.tsx` | Local (Vitest) | E2 | passou |
| C01 Prévia | admin | E2E (Playwright contra dev, conta de teste) | `codigo/e2e-web/journeys/05-backoffice/07-cuidar-do-catalogo-base.spec.mjs` | dev | E3 | passou |
| C02 Antes e depois | ali | mockado | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-bko-catbase-lotes.test.ts` | Local (Vitest) | E1 | passou |
| C02 Antes e depois | admin | mockado | `codigo/apps/web-admin-app/tests/catalog-batches.test.tsx` | Local (Vitest) | E2 | passou |
| C02 Antes e depois | admin | screenshot (Chromium, captura `bko-lotes-previa`) | `06-qualidade/auditorias-de-desenvolvimento/05-backoffice/roteiro-de-captura.json` | Local (Chromium) | E2 | passou |
| C02 Antes e depois | admin | E2E (Playwright contra dev, conta de teste) | `codigo/e2e-web/journeys/05-backoffice/07-cuidar-do-catalogo-base.spec.mjs` | dev | E3 | passou |
| C03 Nada muda na prévia | ali | mockado | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-bko-catbase-lotes.test.ts` | Local (Vitest) | E1 | passou |
| C03 Nada muda na prévia | admin | mockado | `codigo/apps/web-admin-app/tests/catalog-batches.test.tsx` | Local (Vitest) | E2 | passou |
| C03 Nada muda na prévia | admin | E2E (Playwright contra dev, conta de teste) | `codigo/e2e-web/journeys/05-backoffice/07-cuidar-do-catalogo-base.spec.mjs` | dev | E4 | passou |
| C04 Arquivo grande demais | ali | unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-bko-catbase-lotes.test.ts` | Local (Vitest) | E1 | passou |
| C04 Arquivo grande demais | admin | mockado | `codigo/apps/web-admin-app/tests/catalog-batches.test.tsx` | Local (Vitest) | E2 | passou |
| C04 Arquivo grande demais | admin | E2E (Playwright contra dev, conta de teste) | `codigo/e2e-web/journeys/05-backoffice/07-cuidar-do-catalogo-base.spec.mjs` | dev | E3 | passou |
| C05 Fora do modelo | ali | unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-bko-catbase-lotes.test.ts` | Local (Vitest) | E1 | passou |
| C05 Fora do modelo | admin | mockado | `codigo/apps/web-admin-app/tests/catalog-batches.test.tsx` | Local (Vitest) | E2 | passou |
| C05 Fora do modelo | admin | E2E (Playwright contra dev, conta de teste) | `codigo/e2e-web/journeys/05-backoffice/07-cuidar-do-catalogo-base.spec.mjs` | dev | E3 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-24 | `1a22a388b` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#621; anexos em `06-qualidade/auditorias-de-desenvolvimento/05-backoffice/_local/` |
| E2 | 2026-12-25 | `54f6d5864` | Local (Vitest e Chromium) | passou | PR titsch-guilherme/my-family-pal#706; anexos em `06-qualidade/auditorias-de-desenvolvimento/05-backoffice/_local/` |
| E3 | 2026-12-25 | `923949336` | dev (Playwright, Chromium) | passou | PR titsch-guilherme/my-family-pal#726: jornada `07-cuidar-do-catalogo-base`, com o PR 718 publicado; cobre C01, C02, C03, C04, C05 |
| E4 | 2026-12-25 | `3e78959e4` | dev (Playwright, Chromium) | passou | PR titsch-guilherme/my-family-pal#PENDENTE: jornada `07-cuidar-do-catalogo-base`; a prévia também não muda a busca da família; cobre C03 |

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

O serviço prova o seu lado com os adaptadores em memória (linhas `ali`). A tela prova o lado dela com a API simulada e com as capturas (linhas `admin`). A jornada E2E prova os dois juntos em dev, com o DynamoDB, o S3 e o SQS reais (2026-12-25).
