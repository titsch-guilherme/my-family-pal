---
id: VAL-RF-BKO-ACESSO-003
status: rascunho
deriva_de: [01-requisitos-funcionais/05-backoffice/capacidades/acesso-de-operadores/historias-de-usuario]
afeta: []
rf: RF-BKO-ACESSO-003
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-23
---

# Validação — RF-BKO-ACESSO-003 Um login para o frontend, a API e o MCP

Requisito: [RF-BKO-ACESSO-003](../../../../01-requisitos-funcionais/05-backoffice/capacidades/acesso-de-operadores/historias-de-usuario/README.md#rf-bko-acesso-003--um-login-para-o-frontend-a-api-e-o-mcp) · capacidade `acesso-de-operadores` · matriz: [RF-BKO-ACESSO-003](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-BKO-ACESSO-003` | `ca1fc371cdb2d0ed` | — |
| Cenário | `MCP com a sessão já aberta` | `61e372450d5deeb8` | — |
| Cenário | `API por um script` | `c3ec1f18e8064ec6` | — |
| Cenário | `Sessão vencida em todos os canais` | `18f5c133cc3cb895` | — |
| Cenário | `Sair de tudo` | `fa298753fdc745ea` | — |
| RN | `RN-BKO-ACESSO-003` | `34ca3631accc1be2` | — |
| RN | `RN-BKO-ACESSO-004` | `ded9952d2d832281` | — |
| Contrato | `codigo/contratos/backoffice/admin/queries/AdminGetMyOperator.v1.json` | `29da6ca2036059e6` | — |
| Tela | `backoffice/Entrar` | `4084071cc89e71ce` | — |
| Componente | `Badge` | `ee6d5a9ea892e214` | — |
| Componente | `Banner` | `ccded58ba9b878c6` | — |
| Componente | `Button` | `14619664fcc3d575` | — |
| Componente | `Card` | `45548f5420e11dbb` | — |
| Componente | `Field` | `d52ff7b13a7cc200` | — |
| Componente | `Sheet` | `3bc0c698c67722db` | — |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-BKO-ACESSO-003` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 MCP com a sessão já aberta | bko | — | N/A — a autorização do cliente é do Cognito e do `mcp-backoffice` | — | — | — |
| C01 MCP com a sessão já aberta | mcp | unitário | `codigo/servicos/mcp-backoffice/tests/sign-in.test.ts` | Local (Vitest) | E2 | passou |
| C02 API por um script | bko | — | N/A — o login pelo navegador e a emissão do token são do Cognito | — | — | — |
| C03 Sessão vencida em todos os canais | admin | mockado | `codigo/apps/web-admin-app/tests/account.test.tsx` | Local (Vitest) | E2 | passou |
| C03 Sessão vencida em todos os canais | bko | unitário | `codigo/servicos/servicos-cqrs/servico-backoffice/command-side/tests/operators.test.ts` | Local (Vitest) | E1 | passou |
| C03 Sessão vencida em todos os canais | mcp | unitário | `codigo/servicos/mcp-backoffice/tests/domain.test.ts` | Local (Vitest) | E2 | passou |
| C04 Sair de tudo | admin | mockado | `codigo/apps/web-admin-app/tests/account.test.tsx` | Local (Vitest) | E2 | passou |
| C04 Sair de tudo | bko | unitário | `codigo/servicos/servicos-cqrs/servico-backoffice/command-side/tests/operators.test.ts` | Local (Vitest) | E1 | passou |
| C04 Sair de tudo | mcp | unitário | `codigo/servicos/mcp-backoffice/tests/domain.test.ts` | Local (Vitest) | E2 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-24 | `dcda3a9c3` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#477; anexos em `06-qualidade/auditorias-de-desenvolvimento/05-backoffice/_local/` |
| E2 | 2026-12-25 | `46b758f44` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#9999; anexos em `06-qualidade/auditorias-de-desenvolvimento/05-backoffice/_local/` |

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

C01 e C02 no painel, e C02 no MCP, estão adiados até a jornada E2E contra `dev` (`DEC-1468`): a autorização é a página de login do Cognito.
