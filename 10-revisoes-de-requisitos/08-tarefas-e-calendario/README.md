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

_Seção gerada por `revisao_requisitos.py` em 2026-12-24T01:50:16. Não edite à mão._

## Prontidão atual (2026-12-24)

**0 de 51 RFs prontos para desenvolvimento (0.0%)**; 54 artefatos bloqueando.

| Tipo | Total | Aprovados | Rejeitados na revisão |
|---|---|---|---|
| Requisito | 51 | 0 | 0 |
| Pergunta em aberto | 24 | 2 | 0 |
| ADR | 11 | 6 | 0 |

Principais bloqueios:

- Schemas JSON dos contratos em `codigo/contratos/<servico>/` — ausentes (51 RF)
- ADR-0087 — Repetição e ocorrências calculadas na leitura — proposto (24 RF)
- ADR-0086 — Serviço único para tarefas e calendário — proposto (15 RF)
- Aprovação dos RFs da capacidade quadro-de-tarefas — não aprovados (10 RF)
- Aprovação dos casos de teste da capacidade quadro-de-tarefas — não aprovados (10 RF)
- Telas da capacidade quadro-de-tarefas (não desenhadas) — ausentes (10 RF)
- ADR-0090 — Estrelas como extrato e hábitos calculados na leitura — proposto (9 RF)
- Aprovação dos RFs da capacidade calendario-da-familia — não aprovados (7 RF)
- Aprovação dos RFs da capacidade tarefas-domesticas — não aprovados (7 RF)
- Aprovação dos casos de teste da capacidade calendario-da-familia — não aprovados (7 RF)

## Auditorias

| Data | RFs prontos | % | Bloqueios | Relatório |
|---|---|---|---|---|
| 2026-12-24 | 0 / 51 | 0.0% | 54 | [2026-12-24-auditoria.html](auditorias/2026-12-24-auditoria.html) |

## Rodadas de revisão

| Rodada | Gerada | Registrada | Revisor | Aprovados | Rejeitados | Pendentes |
|---|---|---|---|---|---|---|
| [2026-12-24-r03](revisoes/2026-12-24-r03/) | 2026-12-24 | — | — | — | — | — |
| [2026-12-24-r02](revisoes/2026-12-24-r02/) | 2026-12-24 | — | — | — | — | — |
| [2026-12-24-r01](revisoes/2026-12-24-r01/) | 2026-12-24 | 2026-12-24 | — | 3 | 2 | 106 |

<!-- gerado:fim -->
