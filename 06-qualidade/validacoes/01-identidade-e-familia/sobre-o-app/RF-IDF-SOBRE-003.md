---
id: VAL-RF-IDF-SOBRE-003
status: rascunho
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia/capacidades/sobre-o-app/historias-de-usuario]
afeta: []
rf: RF-IDF-SOBRE-003
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-13
---

# Validação — RF-IDF-SOBRE-003 Termos de Uso e Política de Privacidade a partir do app

Requisito: [RF-IDF-SOBRE-003](../../../../01-requisitos-funcionais/01-identidade-e-familia/capacidades/sobre-o-app/historias-de-usuario/README.md#rf-idf-sobre-003--termos-de-uso-e-política-de-privacidade-a-partir-do-app) · capacidade `sobre-o-app` · matriz: [RF-IDF-SOBRE-003](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-IDF-SOBRE-003` | `5800fb6d98bf8f6a` | — |
| Cenário | `Versão aceita visível` | `d712f518d8c1ceb2` | — |
| Cenário | `Abrir os Termos de Uso` | `a1c0fe90e48c784b` | — |
| Cenário | `Abrir a Política de Privacidade no idioma primário` | `7b2be77f9063dd97` | — |
| Cenário | `Mesmo ambiente` | `dbfa06f780ff356e` | — |
| Cenário | `Sem conexão` | `49080711de667594` | — |
| Cenário | `Nova versão ainda não aceita` | `19926d049e6ecdd6` | — |
| RN | `RN-IDF-SOBRE-003` | `ec4a79936e395203` | — |
| RN | `RN-IDF-SOBRE-004` | `dbc2a394012bbef6` | — |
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

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-IDF-SOBRE-003` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Versão aceita visível |  |  |  |  |  |  |
| C02 Abrir os Termos de Uso |  |  |  |  |  |  |
| C03 Abrir a Política de Privacidade no idioma primário |  |  |  |  |  |  |
| C04 Mesmo ambiente |  |  |  |  |  |  |
| C05 Sem conexão |  |  |  |  |  |  |
| C06 Nova versão ainda não aceita |  |  |  |  |  |  |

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
