---
id: VAL-RF-BKO-ACESSO-004
status: rascunho
deriva_de: [01-requisitos-funcionais/05-backoffice/capacidades/acesso-de-operadores/historias-de-usuario]
afeta: []
rf: RF-BKO-ACESSO-004
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-23
---

# Validação — RF-BKO-ACESSO-004 Reautenticar antes de ação irreversível

Requisito: [RF-BKO-ACESSO-004](../../../../01-requisitos-funcionais/05-backoffice/capacidades/acesso-de-operadores/historias-de-usuario/README.md#rf-bko-acesso-004--reautenticar-antes-de-ação-irreversível) · capacidade `acesso-de-operadores` · matriz: [RF-BKO-ACESSO-004](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-BKO-ACESSO-004` | `58edf2d6beebf701` | — |
| Cenário | `Excluir conta pede a passkey` | `5c7062b2c2018839` | — |
| Cenário | `Reautenticação recente` | `5d4aeb9a0044558a` | — |
| Cenário | `Ação reversível` | `0611016e5d045135` | — |
| Cenário | `Pelo MCP` | `5b13ca30d6042554` | — |
| RN | `RN-BKO-ACESSO-005` | `5459660abdd6d9d2` | — |
| Contrato | `codigo/contratos/backoffice/admin/commands/AdminDeactivateOperator.v1.json` | `b8f15275bbbf6ed0` | — |
| Contrato | `codigo/contratos/family/admin/commands/AdminDeleteUserAccount.v1.json` | `e36db12c67100b10` | — |
| Contrato | `codigo/contratos/family/admin/commands/AdminGrantMemberMcpAccess.v1.json` | `b8d31b323a66533c` | — |
| Contrato | `codigo/contratos/family/admin/commands/AdminRemoveMember.v1.json` | `d9869123666d822e` | — |
| Contrato | `codigo/contratos/agent/admin/commands/AdminRemoveToolConfirmationOverride.v1.json` | `0902211a921ed77f` | — |
| Contrato | `codigo/contratos/backoffice/admin/commands/AdminResetOperatorFactors.v1.json` | `c00b9e47613141e3` | — |
| Contrato | `codigo/contratos/agent/admin/commands/AdminResumeAssistant.v1.json` | `c14ce522ccc6de6b` | — |
| Contrato | `codigo/contratos/agent/admin/commands/AdminSetAssistantMonthlyCap.v1.json` | `36ef17cd07a98f64` | — |
| Contrato | `codigo/contratos/agent/admin/commands/AdminSetAssistantRequestLimits.v1.json` | `8b09df6aa0741d2e` | — |
| Contrato | `codigo/contratos/agent/admin/commands/AdminSetFamilyAssistantCapException.v1.json` | `feb73e0d3c0986ca` | — |
| Contrato | `codigo/contratos/agent/admin/commands/AdminSetToolConfirmationOverride.v1.json` | `18575a1d74940651` | — |
| Contrato | `codigo/contratos/agent/admin/commands/AdminSuspendAssistant.v1.json` | `1562e207bce5554e` | — |
| Tela | `backoffice/Entrar` | `4084071cc89e71ce` | — |
| Tela | `backoffice/FichaUsuario` | `3391510ecc24e5e6` | — |
| Componente | `Avatar` | `6401c9f0d21fa338` | — |
| Componente | `Badge` | `ee6d5a9ea892e214` | — |
| Componente | `Banner` | `ccded58ba9b878c6` | — |
| Componente | `Button` | `14619664fcc3d575` | — |
| Componente | `Card` | `45548f5420e11dbb` | — |
| Componente | `DataTable` | `37cd167958beaa19` | — |
| Componente | `Field` | `d52ff7b13a7cc200` | — |
| Componente | `InlineConfirm` | `77a0f4211b0b008b` | — |
| Componente | `NavigationRail` | `6018bfc482d1154d` | — |
| Componente | `SegmentedControl` | `7abe6fd2d73d2460` | — |
| Componente | `Sheet` | `3bc0c698c67722db` | — |
| Componente | `Snackbar` | `40edabe787a2d1cc` | — |
| Fluxo | `backoffice/01-atender-suporte` | `03634ee6ec36aab4` | — |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-BKO-ACESSO-004` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Excluir conta pede a passkey | bko | unitário | `codigo/servicos/servicos-cqrs/servico-backoffice/command-side/tests/operators.test.ts` | Local (Vitest) | E1 | passou |
| C01 Excluir conta pede a passkey | mcp | unitário | `codigo/servicos/mcp-backoffice/tests/domain.test.ts` | Local (Vitest) | E2 | passou |
| C02 Reautenticação recente | bko | unitário | `codigo/servicos/servicos-cqrs/servico-backoffice/command-side/tests/operators.test.ts` | Local (Vitest) | E1 | passou |
| C02 Reautenticação recente | mcp | — | N/A — quem decide se a passkey ainda vale é a API; o MCP só repassa a resposta (C01) | — | — | — |
| C03 Ação reversível | bko | unitário | `codigo/servicos/servicos-cqrs/servico-backoffice/command-side/tests/operators.test.ts` | Local (Vitest) | E1 | passou |
| C03 Ação reversível | mcp | — | N/A — quem decide se a passkey ainda vale é a API; o MCP só repassa a resposta (C01) | — | — | — |
| C04 Pelo MCP | admin | mockado | `codigo/apps/web-admin-app/tests/approve-action.test.tsx` | Local (Vitest) | E2 | passou |
| C04 Pelo MCP | bko | unitário | `codigo/servicos/servicos-cqrs/servico-backoffice/command-side/tests/action-requests.test.ts` | Local (Vitest) | E2 | passou |
| C04 Pelo MCP | mcp | mockado | `codigo/servicos/mcp-backoffice/tests/mcp.test.ts` | Local (Vitest) | E2 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-24 | `dcda3a9c3` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#477; anexos em `06-qualidade/auditorias-de-desenvolvimento/05-backoffice/_local/` |
| E2 | 2026-12-24 | `2ed236696` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#550; anexos em `06-qualidade/auditorias-de-desenvolvimento/05-backoffice/_local/` |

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

No painel, C01, C02 e C03 estão adiados até a ficha do usuário ter os botões de excluir e bloquear (`DEC-1467`). No serviço, eles estão provados com o pool em memória; falta a jornada E2E contra `dev`. O C04 é a página que aprova uma ação do MCP (`RF-BKO-MCP-004`).
