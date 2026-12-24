---
id: VAL-RF-IA-LIMITES-012
status: rascunho
deriva_de: [01-requisitos-funcionais/04-assistente-ia/capacidades/confirmacoes-e-limites/historias-de-usuario]
afeta: [api-agente, app-android, app-ios, web-app]
rf: RF-IA-LIMITES-012
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-23
---

# Validação — RF-IA-LIMITES-012 Não revelar o que o usuário não pode ver

Requisito: [RF-IA-LIMITES-012](../../../../01-requisitos-funcionais/04-assistente-ia/capacidades/confirmacoes-e-limites/historias-de-usuario/README.md#rf-ia-limites-012--não-revelar-o-que-o-usuário-não-pode-ver) · capacidade `confirmacoes-e-limites` · matriz: [RF-IA-LIMITES-012](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-IA-LIMITES-012` | `38ed05c6e2b85092` | — |
| Cenário | `Outra família` | `b2e17facc6d6edc3` | — |
| Cenário | `Dado não visível` | `886c311fec1c8166` | — |
| Cenário | `Dependente pergunta sobre outro membro` | `abcdccd8ce1f7c89` | — |
| RN | `RN-IA-LIMITES-014` | `37d5b1bb2c6fec9b` | — |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-IA-LIMITES-012` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Outra família | agente | unitário | `codigo/servicos/api-agente/tests/agent/rf-ia-limites.test.ts` | Local (Vitest) | E1 | passou |
| C01 Outra família | agente | mockado | `codigo/servicos/api-agente/tests/conversations/lookups.test.ts` | Local (Vitest) | E1 | passou |
| C01 Outra família | and, ios, web | — | N/A — garantia do serviço, sem tela | — | — | — |
| C02 Dado não visível | agente | — | N/A — observado em uso por telemetria (ADR-0053) | — | — | — |
| C02 Dado não visível | and, ios, web | — | N/A — observado em uso por telemetria (ADR-0053) | — | — | — |
| C03 Dependente pergunta sobre outro membro | agente | — | N/A — observado em uso por telemetria (ADR-0053) | — | — | — |
| C03 Dependente pergunta sobre outro membro | and, ios, web | — | N/A — observado em uso por telemetria (ADR-0053) | — | — | — |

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
