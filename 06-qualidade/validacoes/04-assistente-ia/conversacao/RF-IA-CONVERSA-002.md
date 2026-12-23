---
id: VAL-RF-IA-CONVERSA-002
status: rascunho
deriva_de: [01-requisitos-funcionais/04-assistente-ia/capacidades/conversacao/historias-de-usuario]
afeta: [api-agente, app-android, app-ios, web-app]
rf: RF-IA-CONVERSA-002
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-23
---

# Validação — RF-IA-CONVERSA-002 Pedido em linguagem natural

Requisito: [RF-IA-CONVERSA-002](../../../../01-requisitos-funcionais/04-assistente-ia/capacidades/conversacao/historias-de-usuario/README.md#rf-ia-conversa-002--pedido-em-linguagem-natural) · capacidade `conversacao` · matriz: [RF-IA-CONVERSA-002](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-IA-CONVERSA-002` | `d9ed55a251cf307d` | — |
| Cenário | `Pedido com ação` | `57dd689bdbb4cf00` | — |
| Cenário | `Informação faltando` | `7a29824cfec5c6b7` | — |
| Cenário | `Pergunta sem ação` | `a428e366d33615c0` | — |
| Cenário | `Idioma do app` | `05637540276a3e3e` | — |
| RN | `RN-IA-CONVERSA-002` | `b2664860bd7f3514` | — |
| RN | `RN-IA-CONVERSA-003` | `9c1872167c2bf2dd` | — |
| Contrato | `codigo/contratos/agent/commands/SendMessage.v1.json` | `e8af92d60ec628d3` | — |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-IA-CONVERSA-002` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Pedido com ação | agente | — | N/A — observado em uso por telemetria (ADR-0053) | — | — | — |
| C01 Pedido com ação | and, ios, web | — | N/A — observado em uso por telemetria (ADR-0053) | — | — | — |
| C02 Informação faltando | agente | — | N/A — observado em uso por telemetria (ADR-0053) | — | — | — |
| C02 Informação faltando | and, ios, web | — | N/A — observado em uso por telemetria (ADR-0053) | — | — | — |
| C03 Pergunta sem ação | agente | — | N/A — observado em uso por telemetria (ADR-0053) | — | — | — |
| C03 Pergunta sem ação | and, ios, web | — | N/A — observado em uso por telemetria (ADR-0053) | — | — | — |
| C04 Idioma do app | agente | unitário | `codigo/servicos/api-agente/tests/agent/rf-ia-conversa.test.ts` | Local (Vitest) | E1 | passou |
| C04 Idioma do app | and, ios, web | — | N/A — garantia do serviço, sem tela | — | — | — |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-23 | `77b7a0dc` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#428; anexos em `06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/_local/` |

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
