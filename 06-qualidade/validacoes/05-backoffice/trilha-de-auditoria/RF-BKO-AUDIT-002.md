---
id: VAL-RF-BKO-AUDIT-002
status: rascunho
deriva_de: [01-requisitos-funcionais/05-backoffice/capacidades/trilha-de-auditoria/historias-de-usuario]
afeta: [servico-backoffice, web-admin-app]
rf: RF-BKO-AUDIT-002
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-24
---

# Validação — RF-BKO-AUDIT-002 Consultar a trilha

Requisito: [RF-BKO-AUDIT-002](../../../../01-requisitos-funcionais/05-backoffice/capacidades/trilha-de-auditoria/historias-de-usuario/README.md#rf-bko-audit-002--consultar-a-trilha) · capacidade `trilha-de-auditoria` · matriz: [RF-BKO-AUDIT-002](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-BKO-AUDIT-002` | `16d393357e66cbc2` | — |
| Cenário | `Filtros` | `9b1e60d7bfe96b87` | — |
| Cenário | `Próprias ações` | `78ab540dc11f4b95` | — |
| Cenário | `Exportar para o titular` | `dec09e459a4e242e` | — |
| RN | `RN-BKO-AUDIT-003` | `a562a28c6e93b297` | — |
| Contrato | `codigo/contratos/backoffice/admin/commands/AdminExportAuditLog.v1.json` | `8efabb3c1ed7585d` | — |
| Contrato | `codigo/contratos/backoffice/admin/queries/AdminSearchAuditLog.v1.json` | `70962c862bb78e81` | — |
| Tela | `backoffice/Trilha` | `126142d777f65deb` | — |
| Componente | `Avatar` | `6401c9f0d21fa338` | — |
| Componente | `Badge` | `ee6d5a9ea892e214` | — |
| Componente | `Button` | `14619664fcc3d575` | — |
| Componente | `Card` | `45548f5420e11dbb` | — |
| Componente | `Chip` | `7b4bc821aeb40fc0` | — |
| Componente | `DataTable` | `37cd167958beaa19` | — |
| Componente | `Field` | `d52ff7b13a7cc200` | — |
| Componente | `NavigationRail` | `6018bfc482d1154d` | — |
| Componente | `Sheet` | `3bc0c698c67722db` | — |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-BKO-AUDIT-002` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Filtros | bko, admin |  |  |  |  |  |
| C02 Próprias ações | bko, admin |  |  |  |  |  |
| C03 Exportar para o titular | bko, admin |  |  |  |  |  |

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
