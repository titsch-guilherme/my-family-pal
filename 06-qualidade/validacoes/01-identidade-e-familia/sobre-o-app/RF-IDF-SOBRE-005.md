---
id: VAL-RF-IDF-SOBRE-005
status: rascunho
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia/capacidades/sobre-o-app/historias-de-usuario]
afeta: []
rf: RF-IDF-SOBRE-005
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-13
---

# Validação — RF-IDF-SOBRE-005 Atribuições de dados e conteúdo

Requisito: [RF-IDF-SOBRE-005](../../../../01-requisitos-funcionais/01-identidade-e-familia/capacidades/sobre-o-app/historias-de-usuario/README.md#rf-idf-sobre-005--atribuições-de-dados-e-conteúdo) · capacidade `sobre-o-app` · matriz: [RF-IDF-SOBRE-005](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-IDF-SOBRE-005` | `e3d2c6882f3cf9d6` | — |
| Cenário | `Seção de dados acima das bibliotecas` | `a7c0057b53140229` | — |
| Cenário | `Open Food Facts` | `29b5e5ef0fd04ffb` | — |
| Cenário | `USDA FoodData Central` | `c8d6cc7b711419e9` | — |
| Cenário | `Links externos` | `de8af591fcbbc539` | — |
| Cenário | `Nova fonte de dados` | `918a5c98826c1820` | — |
| RN | `RN-IDF-SOBRE-006` | `2ccc00dc9bb75e4c` | — |
| RN | `RN-IDF-SOBRE-008` | `6b02687032a6f7a8` | — |
| Tela | `identidade-e-familia/SobreApp` | `e9acc76ec75f5890` | — |
| Componente | `Accordion` | `ceea928c8d42482f` | — |
| Componente | `Button` | `14619664fcc3d575` | — |
| Componente | `Card` | `b02205848c0fef54` | — |
| Componente | `IconButton` | `9f61e15a74322502` | — |
| Componente | `ListItem` | `e28783b7588ad6d2` | — |
| Componente | `NavigationRail` | `4feab1921408b8f9` | — |
| Componente | `Snackbar` | `40edabe787a2d1cc` | — |
| Componente | `TabBar` | `09a5d97222cbf08e` | — |
| Componente | `TopBar` | `b587f4f3dccd38b7` | — |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-IDF-SOBRE-005` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Seção de dados acima das bibliotecas |  |  |  |  |  |  |
| C02 Open Food Facts |  |  |  |  |  |  |
| C03 USDA FoodData Central |  |  |  |  |  |  |
| C04 Links externos |  |  |  |  |  |  |
| C05 Nova fonte de dados |  |  |  |  |  |  |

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
