---
id: VAL-RF-IA-FERRAMENTAS-004
status: rascunho
deriva_de: [01-requisitos-funcionais/04-assistente-ia/capacidades/catalogo-de-ferramentas/historias-de-usuario]
afeta: []
rf: RF-IA-FERRAMENTAS-004
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-24
---

# Validação — RF-IA-FERRAMENTAS-004 Ferramentas visíveis conforme o papel do usuário

Requisito: [RF-IA-FERRAMENTAS-004](../../../../01-requisitos-funcionais/04-assistente-ia/capacidades/catalogo-de-ferramentas/historias-de-usuario/README.md#rf-ia-ferramentas-004--ferramentas-visíveis-conforme-o-papel-do-usuário) · capacidade `catalogo-de-ferramentas` · matriz: [RF-IA-FERRAMENTAS-004](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-IA-FERRAMENTAS-004` | `72f7852e09eb07e7` | — |
| Cenário | `Membro não vê ferramentas de administrador` | `aafc428ac713758d` | — |
| Cenário | `Dependente com conta` | `b0d0adb6a9f2ff22` | — |
| Cenário | `Mudança de papel durante a conversa` | `c1f0e526ec26d69e` | — |
| RN | `RN-IA-FERRAMENTAS-004` | `f709521a3ca53840` | — |
| Contrato | `codigo/contratos/family/queries/GetMyContext.v1.json` | `c674cea51bdbff49` | — |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-IA-FERRAMENTAS-004` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Membro não vê ferramentas de administrador | agente |  |  |  |  |  |
| C02 Dependente com conta | agente | unitário | `codigo/servicos/api-agente/tests/agent/rf-ia-ferramentas.test.ts` | Local (Vitest) | E1 | passou |
| C02 Dependente com conta | agente | mockado | `codigo/servicos/api-agente/tests/conversations/tools-by-role.test.ts` | Local (Vitest) | E1 | passou |
| C03 Mudança de papel durante a conversa | agente | unitário | `codigo/servicos/api-agente/tests/agent/rf-ia-ferramentas.test.ts` | Local (Vitest) | E1 | passou |
| C03 Mudança de papel durante a conversa | agente | mockado | `codigo/servicos/api-agente/tests/conversations/tools-by-role.test.ts` | Local (Vitest) | E1 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-24 | `55912958` | Local Linux (nuvem): Vitest (api-agente) | passou | PR titsch-guilherme/my-family-pal#512; anexos em `06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/_local/` |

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

O C01 cita `cancel_invite`, `remove_member` e `add_dependent_member` como só de administrador, mas a RN-IDF-MEMBRO-003 (DIV-015) deixa qualquer adulto usá-las com um dependente. O caso espera a próxima rodada do módulo 04; o que vale hoje (renomear a família, promover e tirar administrador) está em `tests/tool-catalog.test.ts`.
