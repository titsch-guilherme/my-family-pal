---
id: VAL-RF-IA-MCP-010
status: rascunho
deriva_de: [01-requisitos-funcionais/04-assistente-ia/capacidades/acesso-por-mcp/historias-de-usuario]
afeta: []
rf: RF-IA-MCP-010
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-28
---

# Validação — RF-IA-MCP-010 Permitir cada cliente de IA na primeira conexão

Requisito: [RF-IA-MCP-010](../../../../01-requisitos-funcionais/04-assistente-ia/capacidades/acesso-por-mcp/historias-de-usuario/README.md#rf-ia-mcp-010--permitir-cada-cliente-de-ia-na-primeira-conexão) · capacidade `acesso-por-mcp` · matriz: [RF-IA-MCP-010](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-IA-MCP-010` | `fbfc37ca8bac7e0e` | — |
| Cenário | `Primeira conexão sem atrito` | `5da66dccb42e32da` | — |
| Cenário | `Aviso no Início` | `11f696941771efa4` | — |
| Cenário | `Período terminado` | `9ab49f844eabcdbf` | — |
| Cenário | `Permitir` | `44e1c9ea89ba98f0` | — |
| Cenário | `Recusar` | `f8d52e0d42fe4f8a` | — |
| Cenário | `Só na primeira vez` | `c99b6f931dc707f5` | — |
| Cenário | `Pedido vencido` | `4ba895d179207078` | — |
| RN | `RN-IA-MCP-013` | `8756a7d8aed5bc75` | — |
| Tela | `assistente-ia/ConexaoMcp` | `a363874904e08d73` | — |
| Componente | `ActionDock` | `d67f7589857e9fd0` | — |
| Componente | `Banner` | `ccded58ba9b878c6` | — |
| Componente | `Button` | `14619664fcc3d575` | — |
| Componente | `Card` | `45548f5420e11dbb` | — |
| Componente | `EmptyState` | `e81b481a75b072a7` | — |
| Componente | `Field` | `d52ff7b13a7cc200` | — |
| Componente | `ListItem` | `e28783b7588ad6d2` | — |
| Componente | `NavigationRail` | `6018bfc482d1154d` | — |
| Componente | `Snackbar` | `4043294fb5739ed8` | — |
| Componente | `TopBar` | `b587f4f3dccd38b7` | — |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-IA-MCP-010` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Primeira conexão sem atrito |  |  |  |  |  |  |
| C02 Aviso no Início |  |  |  |  |  |  |
| C03 Período terminado |  |  |  |  |  |  |
| C04 Permitir |  |  |  |  |  |  |
| C05 Recusar |  |  |  |  |  |  |
| C06 Só na primeira vez |  |  |  |  |  |  |
| C07 Pedido vencido |  |  |  |  |  |  |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|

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
