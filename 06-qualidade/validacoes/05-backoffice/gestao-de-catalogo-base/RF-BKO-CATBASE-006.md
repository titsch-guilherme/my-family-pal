---
id: VAL-RF-BKO-CATBASE-006
status: rascunho
deriva_de: [01-requisitos-funcionais/05-backoffice/capacidades/gestao-de-catalogo-base/historias-de-usuario]
afeta: [servico-alimentacao, web-admin-app]
rf: RF-BKO-CATBASE-006
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-24
---

# Validação — RF-BKO-CATBASE-006 Revisar sugestões de produtos das famílias

Requisito: [RF-BKO-CATBASE-006](../../../../01-requisitos-funcionais/05-backoffice/capacidades/gestao-de-catalogo-base/historias-de-usuario/README.md#rf-bko-catbase-006--revisar-sugestões-de-produtos-das-famílias) · capacidade `gestao-de-catalogo-base` · matriz: [RF-BKO-CATBASE-006](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-BKO-CATBASE-006` | `312ea5e29d5f1a6b` | — |
| Cenário | `Aprovar` | `0c0c40e579d9e6ca` | — |
| Cenário | `Duplicata` | `7153bb24599343d3` | — |
| Cenário | `Sem identificação` | `8972444575e207ea` | — |
| Cenário | `Em lote` | `97c18f8cb58fd1b1` | — |
| RN | `RN-BKO-CATBASE-006` | `dfe8a861a32f7106` | — |
| RN | `RN-BKO-CATBASE-009` | `87806648cd26051f` | — |
| Contrato | `codigo/contratos/nutrition/admin/queries/AdminListFoodSuggestions.v1.json` | `411141940c6e966d` | — |
| Contrato | `codigo/contratos/nutrition/admin/commands/AdminReviewFoodSuggestions.v1.json` | `6b20285ba7d49b4e` | — |
| Tela | `backoffice/Catalogo` | `002b982165b48090` | — |
| Componente | `Avatar` | `6401c9f0d21fa338` | — |
| Componente | `Badge` | `ee6d5a9ea892e214` | — |
| Componente | `Banner` | `ccded58ba9b878c6` | — |
| Componente | `Button` | `14619664fcc3d575` | — |
| Componente | `Card` | `45548f5420e11dbb` | — |
| Componente | `Checkbox` | `ea5728feccf3b51b` | — |
| Componente | `Chip` | `7b4bc821aeb40fc0` | — |
| Componente | `DataTable` | `37cd167958beaa19` | — |
| Componente | `Field` | `d52ff7b13a7cc200` | — |
| Componente | `NavigationRail` | `6018bfc482d1154d` | — |
| Componente | `SegmentedControl` | `7abe6fd2d73d2460` | — |
| Componente | `Sheet` | `3bc0c698c67722db` | — |
| Componente | `Snackbar` | `4043294fb5739ed8` | — |
| Fluxo | `backoffice/02-lote-do-catalogo` | `37b4080fe8225c20` | — |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-BKO-CATBASE-006` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Aprovar | ali | unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-bko-catbase-006.test.ts` | Local (Vitest) | E2 | passou |
| C01 Aprovar | ali | mockado | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-bko-catbase-006.test.ts` | Local (Vitest) | E5 | passou |
| C01 Aprovar | admin | mockado | `codigo/apps/web-admin-app/tests/base-catalog.test.tsx` | Local (Vitest) | E7 | passou |
| C01 Aprovar | admin | E2E (Playwright contra dev, conta de teste) | `codigo/e2e-web/journeys/05-backoffice/07-cuidar-do-catalogo-base.spec.mjs` | dev | E6 | passou |
| C02 Duplicata | ali | mockado | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-bko-catbase-006.test.ts` | Local (Vitest) | E5 | passou |
| C02 Duplicata | admin | mockado | `codigo/apps/web-admin-app/tests/base-catalog.test.tsx` | Local (Vitest) | E7 | passou |
| C02 Duplicata | admin | E2E (Playwright contra dev, conta de teste) | `codigo/e2e-web/journeys/05-backoffice/07-cuidar-do-catalogo-base.spec.mjs` | dev | E6 | passou |
| C03 Sem identificação | ali | mockado | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-bko-catbase-006.test.ts` | Local (Vitest) | E5 | passou |
| C03 Sem identificação | admin | mockado | `codigo/apps/web-admin-app/tests/base-catalog.test.tsx` | Local (Vitest) | E7 | passou |
| C03 Sem identificação | admin | screenshot (Chromium, captura `bko-catalogo-sugestoes`) | `06-qualidade/auditorias-de-desenvolvimento/05-backoffice/roteiro-de-captura.json` | Local (Chromium) | E7 | passou |
| C03 Sem identificação | admin | E2E (Playwright contra dev, conta de teste) | `codigo/e2e-web/journeys/05-backoffice/07-cuidar-do-catalogo-base.spec.mjs` | dev | E6 | passou |
| C04 Em lote | ali | mockado | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-bko-catbase-006.test.ts` | Local (Vitest) | E5 | passou |
| C04 Em lote | admin | — | N/A — a aprovação em lote é pelo MCP; a tela decide uma sugestão por vez | — | — | N/A |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-24 | `15d0ba248` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#652; anexos em `06-qualidade/auditorias-de-desenvolvimento/05-backoffice/_local/` |
| E2 | 2026-12-25 | `15d0ba248` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#652; anexos em `06-qualidade/auditorias-de-desenvolvimento/05-backoffice/_local/` |
| E3 | 2026-12-25 | `60572771a` | Local (Vitest e Chromium) | passou | PR titsch-guilherme/my-family-pal#678; anexos em `06-qualidade/auditorias-de-desenvolvimento/05-backoffice/_local/` |
| E4 | 2026-12-25 | `d70d5cc38` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#711; anexos em `06-qualidade/auditorias-de-desenvolvimento/05-backoffice/_local/` |
| E5 | 2026-12-25 | `e314aee76` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#718; anexos em `06-qualidade/auditorias-de-desenvolvimento/05-backoffice/_local/` |
| E6 | 2026-12-25 | `923949336` | dev (Playwright, Chromium) | passou | PR titsch-guilherme/my-family-pal#726: jornada `07-cuidar-do-catalogo-base`, com o PR 718 publicado; cobre C01, C02, C03 |
| E7 | 2026-12-25 | `7080867ac` | Local (Vitest e Chromium) | passou | PR titsch-guilherme/my-family-pal#PENDENTE; anexos em `06-qualidade/auditorias-de-desenvolvimento/05-backoffice/_local/` |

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
