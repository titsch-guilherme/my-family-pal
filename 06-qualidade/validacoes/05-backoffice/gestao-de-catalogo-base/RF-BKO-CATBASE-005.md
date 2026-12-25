---
id: VAL-RF-BKO-CATBASE-005
status: rascunho
deriva_de: [01-requisitos-funcionais/05-backoffice/capacidades/gestao-de-catalogo-base/historias-de-usuario]
afeta: [servico-alimentacao, web-admin-app]
rf: RF-BKO-CATBASE-005
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-24
---

# Validação — RF-BKO-CATBASE-005 Corrigir um item pela tela

Requisito: [RF-BKO-CATBASE-005](../../../../01-requisitos-funcionais/05-backoffice/capacidades/gestao-de-catalogo-base/historias-de-usuario/README.md#rf-bko-catbase-005--corrigir-um-item-pela-tela) · capacidade `gestao-de-catalogo-base` · matriz: [RF-BKO-CATBASE-005](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-BKO-CATBASE-005` | `03049f082710bf3d` | — |
| Cenário | `Corrigir` | `8f6de928bbc82442` | — |
| Cenário | `Alimento já copiado pela família` | `eca72d03c9813775` | — |
| Cenário | `Selo cai ao editar valores` | `12e0c8be53a4e201` | — |
| RN | `RN-BKO-CATBASE-002` | `5c186ecbe5dbed13` | — |
| RN | `RN-BKO-CATBASE-004` | `55a2116dc17daf60` | — |
| RN | `RN-BKO-CATBASE-008` | `66c869de93df35f9` | — |
| Contrato | `codigo/contratos/nutrition/admin/commands/AdminUpdateBaseFood.v1.json` | `a4de2eb31ba4616d` | — |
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

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-BKO-CATBASE-005` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Corrigir | ali | unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-bko-catbase-005.test.ts` | Local (Vitest) | E1 | passou |
| C01 Corrigir | admin | mockado | `codigo/apps/web-admin-app/tests/base-catalog.test.tsx` | Local (Vitest) | E3 | passou |
| C01 Corrigir | admin | screenshot (Chromium, captura `bko-catalogo-editar`) | `06-qualidade/auditorias-de-desenvolvimento/05-backoffice/roteiro-de-captura.json` | Local (Chromium) | E3 | passou |
| C01 Corrigir | admin | E2E (Playwright contra dev, conta de teste) | `codigo/e2e-web/journeys/05-backoffice/07-cuidar-do-catalogo-base.spec.mjs` | dev | E5 | passou |
| C02 Alimento já copiado pela família | ali | — | N/A — a função dos operadores só alcança as partições do catálogo base, conferido em `codigo/infra/test/environment-stacks.test.ts` (RN-BKO-CATBASE-001); o caso é da tela e da jornada E2E | — | — | N/A |
| C02 Alimento já copiado pela família | admin | mockado | `codigo/apps/web-admin-app/tests/base-catalog.test.tsx` | Local (Vitest) | E3 | passou |
| C02 Alimento já copiado pela família | admin | E2E (Playwright contra dev, conta de teste) | `codigo/e2e-web/journeys/05-backoffice/07-cuidar-do-catalogo-base.spec.mjs` | dev | E5 | passou |
| C03 Selo cai ao editar valores | ali | unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-bko-catbase-005.test.ts` | Local (Vitest) | E1 | passou |
| C03 Selo cai ao editar valores | admin | mockado | `codigo/apps/web-admin-app/tests/base-catalog.test.tsx` | Local (Vitest) | E3 | passou |
| C03 Selo cai ao editar valores | admin | screenshot (Chromium, captura `bko-catalogo-salvo`) | `06-qualidade/auditorias-de-desenvolvimento/05-backoffice/roteiro-de-captura.json` | Local (Chromium) | E3 | passou |
| C03 Selo cai ao editar valores | admin | E2E (Playwright contra dev, conta de teste) | `codigo/e2e-web/journeys/05-backoffice/07-cuidar-do-catalogo-base.spec.mjs` | dev | E5 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-24 | `e86b63d31` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#597; anexos em `06-qualidade/auditorias-de-desenvolvimento/05-backoffice/_local/` |
| E2 | 2026-12-24 | `faa59b036` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#639; anexos em `06-qualidade/auditorias-de-desenvolvimento/05-backoffice/_local/` |
| E3 | 2026-12-25 | `60572771a` | Local (Vitest e Chromium) | passou | PR titsch-guilherme/my-family-pal#678; anexos em `06-qualidade/auditorias-de-desenvolvimento/05-backoffice/_local/` |
| E4 | 2026-12-25 | `d70d5cc38` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#711; anexos em `06-qualidade/auditorias-de-desenvolvimento/05-backoffice/_local/` |
| E5 | 2026-12-25 | `923949336` | dev (Playwright, Chromium) | passou | PR titsch-guilherme/my-family-pal#PENDENTE: jornada `07-cuidar-do-catalogo-base`, com o PR 718 publicado; cobre C01, C02, C03 |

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

O serviço prova a correção e o selo com os adaptadores em memória e a transação com o cliente do DynamoDB simulado (linhas `ali`). O C02 é provado pela tela e pela jornada E2E: o serviço não toca nos alimentos das famílias, e a política de acesso da função só alcança as partições do catálogo base. O recálculo das receitas (RN-BKO-CATBASE-004) é provado em `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rn-bko-catbase-004.test.ts` (E2). As telas vêm nos próximos PRs.
