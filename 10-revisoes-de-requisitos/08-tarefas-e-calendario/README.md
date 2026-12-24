---
id: REV-TAR
status: ativo
deriva_de: [01-requisitos-funcionais/08-tarefas-e-calendario, 10-revisoes-de-requisitos/README.md]
afeta: [01-requisitos-funcionais/08-tarefas-e-calendario, 05-design, 03-arquitetura/01-sistema/02-decisoes-adr]
atualizado: 2026-12-24
---

# Revisões — 08-tarefas-e-calendario (`08-tarefas-e-calendario`)

Registro das auditorias de prontidão e das rodadas de revisão holística do módulo [`01-requisitos-funcionais/08-tarefas-e-calendario`](../../01-requisitos-funcionais/08-tarefas-e-calendario/README.md). Processo e comandos: [`../README.md`](../README.md).

- `estado.json`: última decisão de cada item (RF, pergunta, ADR, componente, tela, fluxo), com o histórico e o hash do conteúdo revisado.
- `auditorias/`: um HTML e um JSON por data (o JSON alimenta a evolução).
- `revisoes/AAAA-MM-DD-rNN/`: `revisao.html` gerado para a rodada, `decisoes.json` exportado da página e `resumo.md`.

<!-- gerado:inicio -->

_Seção gerada por `revisao_requisitos.py` em 2026-12-24T02:20:49. Não edite à mão._

## Prontidão atual (2026-12-24)

**0 de 51 RFs prontos para desenvolvimento (0.0%)**; 15 artefatos bloqueando.

| Tipo | Total | Aprovados | Rejeitados na revisão |
|---|---|---|---|
| Requisito | 51 | 51 | 0 |
| Pergunta em aberto | 24 | 24 | 0 |
| ADR | 11 | 11 | 0 |
| Componente | 25 | 22 | 0 |
| Tela | 11 | 0 | 0 |
| Fluxo | 5 | 0 | 0 |

Principais bloqueios:

- Schemas JSON dos contratos em `codigo/contratos/<servico>/` — ausentes (51 RF)
- Componente TaskItem — em revisão (18 RF)
- Tela QuadroTarefas — em revisão (16 RF)
- Componente MonthGrid — em revisão (12 RF)
- Tela FormularioTarefa — em revisão (12 RF)
- Componente EventItem — em revisão (10 RF)
- Tela Calendario — em revisão (10 RF)
- Tela AgendasConectadas — em revisão (6 RF)
- Tela Lembretes — em revisão (5 RF)
- Tela CaixaTarefas — em revisão (3 RF)

## Auditorias

| Data | RFs prontos | % | Bloqueios | Relatório |
|---|---|---|---|---|
| 2026-12-24 | 0 / 51 | 0.0% | 10 | [2026-12-24-auditoria.html](auditorias/2026-12-24-auditoria.html) |

## Rodadas de revisão

| Rodada | Gerada | Registrada | Revisor | Aprovados | Rejeitados | Pendentes |
|---|---|---|---|---|---|---|
| [2026-12-24-r04](revisoes/2026-12-24-r04/) | 2026-12-24 | — | — | — | — | — |
| [2026-12-24-r03](revisoes/2026-12-24-r03/) | 2026-12-24 | 2026-12-24 | Guilherme | 138 | 0 | 0 |
| [2026-12-24-r02](revisoes/2026-12-24-r02/) | 2026-12-24 | — | — | — | — | — |
| [2026-12-24-r01](revisoes/2026-12-24-r01/) | 2026-12-24 | 2026-12-24 | — | 3 | 2 | 106 |

<!-- gerado:fim -->
