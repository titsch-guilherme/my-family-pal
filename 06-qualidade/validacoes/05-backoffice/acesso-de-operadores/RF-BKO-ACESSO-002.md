---
id: VAL-RF-BKO-ACESSO-002
status: rascunho
deriva_de: [01-requisitos-funcionais/05-backoffice/capacidades/acesso-de-operadores/historias-de-usuario]
afeta: []
rf: RF-BKO-ACESSO-002
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-24
---

# Validação — RF-BKO-ACESSO-002 Primeiro acesso: cadastrar passkey e método de reserva

Requisito: [RF-BKO-ACESSO-002](../../../../01-requisitos-funcionais/05-backoffice/capacidades/acesso-de-operadores/historias-de-usuario/README.md#rf-bko-acesso-002--primeiro-acesso-cadastrar-passkey-e-método-de-reserva) · capacidade `acesso-de-operadores` · matriz: [RF-BKO-ACESSO-002](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-BKO-ACESSO-002` | `9720a7a51ecc2014` | — |
| Cenário | `Configuração obrigatória` | `6fcfbf1c71cc95e2` | — |
| Cenário | `Desistir no meio` | `60a4ca37755f22bc` | — |
| Cenário | `Convite vencido` | `683d1461a44d6530` | — |
| RN | `RN-BKO-ACESSO-002` | `e3b80cfda8c9176a` | — |
| RN | `RN-BKO-ACESSO-006` | `138e8227f643a5f4` | — |
| Contrato | `codigo/contratos/backoffice/admin/queries/AdminGetMyOperator.v1.json` | `f4570cad435f61e3` | — |
| Contrato | `codigo/contratos/backoffice/admin/commands/AdminInviteOperator.v1.json` | `919b5239d8c26b53` | — |
| Tela | `backoffice/Entrar` | `03b941141e331257` | — |
| Componente | `Badge` | `ee6d5a9ea892e214` | — |
| Componente | `Banner` | `ccded58ba9b878c6` | — |
| Componente | `Button` | `14619664fcc3d575` | — |
| Componente | `Card` | `45548f5420e11dbb` | — |
| Componente | `Field` | `d52ff7b13a7cc200` | — |
| Componente | `Sheet` | `3bc0c698c67722db` | — |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-BKO-ACESSO-002` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Configuração obrigatória | bko | unitário | `codigo/servicos/servicos-cqrs/servico-backoffice/command-side/tests/operators.test.ts` | Local (Vitest) | E1 | passou |
| C01 Configuração obrigatória | mcp | unitário | `codigo/servicos/mcp-backoffice/tests/mcp.test.ts` | Local (Vitest) | E1 | passou |
| C01 Configuração obrigatória | admin | mockado | `codigo/apps/web-admin-app/tests/operator-access.test.tsx` | Local (Vitest) | E1 | passou |
| C02 Desistir no meio | bko | — | N/A — quem recomeça a configuração é o login gerenciado; o serviço não guarda etapa | — | — | — |
| C02 Desistir no meio | admin | mockado | `codigo/apps/web-admin-app/tests/operator-access.test.tsx` | Local (Vitest) | E1 | passou |
| C03 Convite vencido | bko | — | N/A — o prazo do convite é do pool do Cognito; o serviço só reenvia o convite | — | — | — |
| C03 Convite vencido | admin | mockado | `codigo/apps/web-admin-app/tests/operator-access.test.tsx` | Local (Vitest) | E1 | passou |
| C01 Configuração obrigatória | admin | screenshot (Chromium, captura `bko-entrar-primeiro-acesso`) | `06-qualidade/auditorias-de-desenvolvimento/05-backoffice/roteiro-de-captura.json` | Local (Chromium) | E1 | passou |
| C03 Convite vencido | admin | screenshot (Chromium, captura `bko-entrar-recuperar`) | `06-qualidade/auditorias-de-desenvolvimento/05-backoffice/roteiro-de-captura.json` | Local (Chromium) | E1 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-24 | `d3eaa721e` | Local (Vitest e Chromium) | passou | PR titsch-guilherme/my-family-pal#PRNUM; anexos em `06-qualidade/auditorias-de-desenvolvimento/05-backoffice/_local/` |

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

O Cognito cadastra o autenticador antes da passkey e deixa pular a passkey; o painel para em "Crie sua passkey" (DEC-1210). Em 2026-12-24, contra dev e antes desta correção, uma jornada com o Cognito real provou o C02 e mostrou que pular a passkey dava acesso ao painel. Falta a jornada E2E depois do deploy. O C03 não tem jornada possível: o convite só vence em 72 horas.
