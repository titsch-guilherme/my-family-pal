---
id: VAL-RF-IA-LIMITES-008
status: rascunho
deriva_de: [01-requisitos-funcionais/04-assistente-ia/capacidades/confirmacoes-e-limites/historias-de-usuario]
afeta: [api-agente]
rf: RF-IA-LIMITES-008
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-23
---

# Validação — RF-IA-LIMITES-008 Auditoria das ações do assistente

Requisito: [RF-IA-LIMITES-008](../../../../01-requisitos-funcionais/04-assistente-ia/capacidades/confirmacoes-e-limites/historias-de-usuario/README.md#rf-ia-limites-008--auditoria-das-ações-do-assistente) · capacidade `confirmacoes-e-limites` · matriz: [RF-IA-LIMITES-008](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-IA-LIMITES-008` | `d7f4d7cd87814d7a` | — |
| Cenário | `Registro de command` | `1af0bc1d1c8d5d75` | — |
| Cenário | `Consultas a dados sensíveis` | `24a5af3ec0e84ecc` | — |
| Cenário | `Registro que não se apaga com a conversa` | `45d6818a1bbfb036` | — |
| RN | `RN-IA-LIMITES-010` | `610341b76dfc24e4` | — |
| Contrato | `codigo/contratos/agent/queries/ListMyAssistantActions.v1.json` | `465dea118f2ecddd` | — |
| Tela | `assistente-ia/AcoesDoAssistente` | `78ea27b0aeeaa4f2` | — |
| Componente | `Badge` | `ee6d5a9ea892e214` | — |
| Componente | `EmptyState` | `e81b481a75b072a7` | — |
| Componente | `IconButton` | `9f61e15a74322502` | — |
| Componente | `ListItem` | `e28783b7588ad6d2` | — |
| Componente | `NavigationRail` | `6018bfc482d1154d` | — |
| Componente | `TopBar` | `b587f4f3dccd38b7` | — |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-IA-LIMITES-008` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Registro de command | agente | unitário | `codigo/servicos/api-agente/tests/agent/rf-ia-acoes.test.ts` | Local (Vitest) | E1 | passou |
| C01 Registro de command | agente | mockado | `codigo/servicos/api-agente/tests/conversations/confirmations.test.ts` | Local (Vitest) | E1 | passou |
| C02 Consultas a dados sensíveis | agente | unitário | `codigo/servicos/api-agente/tests/agent/rf-ia-acoes.test.ts` | Local (Vitest) | E1 | passou |
| C02 Consultas a dados sensíveis | agente | mockado | `codigo/servicos/api-agente/tests/conversations/confirmations.test.ts` | Local (Vitest) | E1 | passou |
| C03 Registro que não se apaga com a conversa | agente | unitário | `codigo/servicos/api-agente/tests/agent/rf-ia-acoes.test.ts` | Local (Vitest) | E1 | passou |
| C03 Registro que não se apaga com a conversa | agente | mockado | `codigo/servicos/api-agente/tests/conversations/confirmations.test.ts` | Local (Vitest) | E1 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-23 | `0834d782` | Local (Vitest) | passou | branch `claude/assistente-registro-de-acoes`; anexos em `06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/_local/` |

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
