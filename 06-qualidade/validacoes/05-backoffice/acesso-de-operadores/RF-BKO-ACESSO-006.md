---
id: VAL-RF-BKO-ACESSO-006
status: rascunho
deriva_de: [01-requisitos-funcionais/05-backoffice/capacidades/acesso-de-operadores/historias-de-usuario]
afeta: []
rf: RF-BKO-ACESSO-006
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-23
---

# Validação — RF-BKO-ACESSO-006 Gerir operadores

Requisito: [RF-BKO-ACESSO-006](../../../../01-requisitos-funcionais/05-backoffice/capacidades/acesso-de-operadores/historias-de-usuario/README.md#rf-bko-acesso-006--gerir-operadores) · capacidade `acesso-de-operadores` · matriz: [RF-BKO-ACESSO-006](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-BKO-ACESSO-006` | `1bb27c2b571c074f` | — |
| Cenário | `Convidar operador` | `7f9f7f4fe01a3e43` | — |
| Cenário | `Mudar papel` | `089c7c3cc12e60f6` | — |
| Cenário | `Desativar operador` | `f892ecce49873931` | — |
| Cenário | `Último administrador` | `dd890a764c9399cc` | — |
| Cenário | `Sem permissão` | `94dd8404a85b9a8e` | — |
| RN | `RN-BKO-ACESSO-006` | `138e8227f643a5f4` | — |
| RN | `RN-BKO-ACESSO-007` | `2c720306100b940d` | — |
| Contrato | `codigo/contratos/backoffice/admin/commands/AdminChangeOperatorRoles.v1.json` | `aa12e5e5b300ef4f` | — |
| Contrato | `codigo/contratos/backoffice/admin/commands/AdminDeactivateOperator.v1.json` | `b8f15275bbbf6ed0` | — |
| Contrato | `codigo/contratos/backoffice/admin/commands/AdminInviteOperator.v1.json` | `f28dc640934696fc` | — |
| Contrato | `codigo/contratos/backoffice/admin/queries/AdminListOperators.v1.json` | `c94ac2e2d90aaef1` | — |
| Tela | `backoffice/Operadores` | `67f51870e9ced59d` | — |
| Componente | `Avatar` | `6401c9f0d21fa338` | — |
| Componente | `Badge` | `ee6d5a9ea892e214` | — |
| Componente | `Button` | `14619664fcc3d575` | — |
| Componente | `Card` | `45548f5420e11dbb` | — |
| Componente | `DataTable` | `37cd167958beaa19` | — |
| Componente | `Field` | `d52ff7b13a7cc200` | — |
| Componente | `InlineConfirm` | `77a0f4211b0b008b` | — |
| Componente | `NavigationRail` | `6018bfc482d1154d` | — |
| Componente | `SegmentedControl` | `7abe6fd2d73d2460` | — |
| Componente | `Sheet` | `3bc0c698c67722db` | — |
| Componente | `Snackbar` | `40edabe787a2d1cc` | — |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-BKO-ACESSO-006` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Convidar operador | admin | mockado | `codigo/apps/web-admin-app/tests/operators.test.tsx` | Local (Vitest) | E2 | passou |
| C01 Convidar operador | bko | unitário | `codigo/servicos/servicos-cqrs/servico-backoffice/command-side/tests/operators.test.ts` | Local (Vitest) | E1 | passou |
| C01 Convidar operador | admin | E2E | `codigo/e2e-web/journeys/05-backoffice/01-equipe-com-acesso.spec.mjs` | dev (Playwright) | E5 | passou |
| C02 Mudar papel | admin | mockado | `codigo/apps/web-admin-app/tests/operators.test.tsx` | Local (Vitest) | E2 | passou |
| C02 Mudar papel | bko | unitário | `codigo/servicos/servicos-cqrs/servico-backoffice/command-side/tests/operators.test.ts` | Local (Vitest) | E1 | passou |
| C02 Mudar papel | mcp | unitário | `codigo/servicos/mcp-backoffice/tests/domain.test.ts` | Local (Vitest) | E3 | passou |
| C03 Desativar operador | admin | mockado | `codigo/apps/web-admin-app/tests/operators.test.tsx` | Local (Vitest) | E2 | passou |
| C03 Desativar operador | bko | unitário | `codigo/servicos/servicos-cqrs/servico-backoffice/command-side/tests/operators.test.ts` | Local (Vitest) | E1 | passou |
| C03 Desativar operador | mcp | unitário | `codigo/servicos/mcp-backoffice/tests/domain.test.ts` | Local (Vitest) | E3 | passou |
| C03 Desativar operador | admin | E2E | `codigo/e2e-web/journeys/05-backoffice/01-equipe-com-acesso.spec.mjs` | dev (Playwright) | E4 | passou |
| C04 Último administrador | admin | mockado | `codigo/apps/web-admin-app/tests/operators.test.tsx` | Local (Vitest) | E2 | passou |
| C04 Último administrador | bko | unitário | `codigo/servicos/servicos-cqrs/servico-backoffice/command-side/tests/adapters.test.ts` | Local (Vitest) | E1 | passou |
| C04 Último administrador | mcp | unitário | `codigo/servicos/mcp-backoffice/tests/domain.test.ts` | Local (Vitest) | E3 | passou |
| C05 Sem permissão | admin | mockado | `codigo/apps/web-admin-app/tests/operators.test.tsx` | Local (Vitest) | E2 | passou |
| C05 Sem permissão | admin | screenshot (Chromium, captura `bko-operadores-sem-permissao`) | `06-qualidade/auditorias-de-desenvolvimento/05-backoffice/roteiro-de-captura.json` | Local (Chromium) | E2 | passou |
| C05 Sem permissão | bko | unitário | `codigo/servicos/servicos-cqrs/servico-backoffice/command-side/tests/operators.test.ts` | Local (Vitest) | E1 | passou |
| C05 Sem permissão | mcp | unitário | `codigo/servicos/mcp-backoffice/tests/domain.test.ts` | Local (Vitest) | E3 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-24 | `dcda3a9c3` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#477; anexos em `06-qualidade/auditorias-de-desenvolvimento/05-backoffice/_local/` |
| E2 | 2026-12-24 | `be4516f3c` | Local (Vitest e Chromium) | passou | PR titsch-guilherme/my-family-pal#502; anexos em `06-qualidade/auditorias-de-desenvolvimento/05-backoffice/_local/` |
| E3 | 2026-12-25 | `4995aebfa` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#657; anexos em `06-qualidade/auditorias-de-desenvolvimento/05-backoffice/_local/` |
| E4 | 2026-12-25 | `768e2f010` | dev (Playwright, deploy de `20a7a4321`) | passou | PR do acesso perdido e das jornadas de saída; anexos em `06-qualidade/auditorias-de-desenvolvimento/05-backoffice/_local/` |
| E5 | 2026-12-25 | `de7838d86` | dev (Playwright, deploy de `20a7a4321`) | passou | PR da Trilha; anexos em `06-qualidade/auditorias-de-desenvolvimento/05-backoffice/_local/` |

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

O serviço prova o seu lado com o pool em memória (linhas `bko`), e o painel prova os cinco casos com a API simulada. A jornada 01 prova C03 em dev, com o Cognito real: o painel que a pessoa desativada tinha aberto para, e o que ela fez continua na trilha. Ela também prova C01 até o convite pendente na lista; a chegada do e-mail não, porque nada é enviado a operador de teste.
