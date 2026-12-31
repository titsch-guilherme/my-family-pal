---
id: VAL-RF-TAR-LEMBRETE-001
status: rascunho
deriva_de: [01-requisitos-funcionais/08-tarefas-e-calendario/capacidades/lembretes/historias-de-usuario]
afeta: [servico-notificacoes]
rf: RF-TAR-LEMBRETE-001
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-31
---

# Validação — RF-TAR-LEMBRETE-001 Ligar os lembretes no aparelho

Requisito: [RF-TAR-LEMBRETE-001](../../../../01-requisitos-funcionais/08-tarefas-e-calendario/capacidades/lembretes/historias-de-usuario/README.md#rf-tar-lembrete-001--ligar-os-lembretes-no-aparelho-decidido-em-2026-12-24-tar-p-13) · capacidade `lembretes` · matriz: [RF-TAR-LEMBRETE-001](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-TAR-LEMBRETE-001` | `ec493009d0492928` | — |
| Cenário | `Pedido no momento certo` | `d3e622616f3e0f88` | — |
| Cenário | `Permissão negada` | `2d37c5e55dd70473` | — |
| Cenário | `Sair da conta` | `37f91a927b21d218` | — |
| RN | `RN-TAR-LEMBRETE-001` | `79ef55f1d33da791` | — |
| RN | `RN-TAR-LEMBRETE-002` | `18718014dcb2dfa1` | — |
| Contrato | `codigo/contratos/notifications/events/DeviceRegistered.v1.json` | `8e366b514315eae6` | — |
| Contrato | `codigo/contratos/notifications/commands/RegisterDevice.v1.json` | `bac6324550c0693d` | — |
| Contrato | `codigo/contratos/notifications/commands/UnregisterDevice.v1.json` | `2941f02229264c7d` | — |
| Tela | `tarefas-e-calendario/Lembretes` | `b203b4a59064b4d3` | — |
| Componente | `ActionDock` | `d67f7589857e9fd0` | — |
| Componente | `Banner` | `ccded58ba9b878c6` | — |
| Componente | `Button` | `14619664fcc3d575` | — |
| Componente | `Checkbox` | `ea5728feccf3b51b` | — |
| Componente | `DatePicker` | `c4b326c3acb4046a` | — |
| Componente | `Field` | `d52ff7b13a7cc200` | — |
| Componente | `IconButton` | `9f61e15a74322502` | — |
| Componente | `ListItem` | `e28783b7588ad6d2` | — |
| Componente | `NavigationRail` | `6018bfc482d1154d` | — |
| Componente | `SegmentedControl` | `7abe6fd2d73d2460` | — |
| Componente | `Sheet` | `3bc0c698c67722db` | — |
| Componente | `Snackbar` | `4043294fb5739ed8` | — |
| Componente | `TopBar` | `b587f4f3dccd38b7` | — |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-TAR-LEMBRETE-001` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Pedido no momento certo | notif | — | N/A — o pedido da permissão é do app no aparelho | — | — | — |
| C02 Permissão negada | notif | — | N/A — a permissão é do sistema do aparelho; não passa pelo serviço | — | — | — |
| C03 Sair da conta | notif | unitário | `codigo/servicos/servicos-cqrs/servico-notificacoes/command-side/tests/rf-tar-lembrete.test.ts` | Local (Vitest) | E2 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-31 | `4159daf57` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#1111; anexos em `06-qualidade/auditorias-de-desenvolvimento/08-tarefas-e-calendario/_local/` |
| E2 | 2026-12-31 | `a53470493` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#1111, depois da revisão; anexos em `06-qualidade/auditorias-de-desenvolvimento/08-tarefas-e-calendario/_local/` |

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
