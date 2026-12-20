---
id: REV-INI
status: ativo
deriva_de: [01-requisitos-funcionais/07-inicio, 10-revisoes-de-requisitos/README.md]
afeta: [01-requisitos-funcionais/07-inicio, 05-design, 03-arquitetura/01-sistema/02-decisoes-adr]
atualizado: 2026-12-20
---

# Revisões — 07-inicio (`07-inicio`)

Registro das auditorias de prontidão e das rodadas de revisão holística do módulo [`01-requisitos-funcionais/07-inicio`](../../01-requisitos-funcionais/07-inicio/README.md). Processo e comandos: [`../README.md`](../README.md).

- `estado.json`: última decisão de cada item (RF, pergunta, ADR, componente, tela, fluxo), com o histórico e o hash do conteúdo revisado.
- `auditorias/`: um HTML e um JSON por data (o JSON alimenta a evolução).
- `revisoes/AAAA-MM-DD-rNN/`: `revisao.html` gerado para a rodada, `decisoes.json` exportado da página e `resumo.md`.

<!-- gerado:inicio -->

_Seção gerada por `revisao_requisitos.py` em 2026-12-20T08:05:29. Não edite à mão._

## Prontidão atual (2026-12-20)

**9 de 27 RFs prontos para desenvolvimento (33.3%)**; 12 artefatos bloqueando.

| Tipo | Total | Aprovados | Rejeitados na revisão |
|---|---|---|---|
| Requisito | 27 | 14 | 0 |
| Pergunta em aberto | 17 | 5 | 0 |
| ADR | 5 | 5 | 0 |
| Componente | 16 | 15 | 0 |
| Tela | 2 | 1 | 0 |

Principais bloqueios:

- Componente Widget — em revisão (18 RF)
- Tela InicioPainel — em revisão (18 RF)
- Aprovação dos RFs da capacidade painel-da-familia — não aprovados (12 RF)
- Aprovação dos casos de teste da capacidade painel-da-familia — não aprovados (12 RF)
- INI-P-14 — Como é a **gamificação**? (PQ-417) — a confirmar (2 RF)
- INI-P-12 — O painel mostra diário, treino e objetivos de **todos os membros**? Hoje `RN-INI-RESUMO-00 — a confirmar (1 RF)
- INI-P-13 — O que conta como **dia completo** de um membro? (PQ-416) — a confirmar (1 RF)
- INI-P-16 — O guia por módulo do Início **substitui** a lista de primeiros passos, e que outras telas  — a confirmar (1 RF)
- INI-P-17 — "Widgets" também na **tela inicial do sistema** (Android e iOS), fora do app? (PQ-420) — a confirmar (1 RF)
- Aprovação dos RFs da capacidade primeiros-passos — não aprovados (1 RF)

## Auditorias

| Data | RFs prontos | % | Bloqueios | Relatório |
|---|---|---|---|---|
| 2026-12-20 | 9 / 27 | 33.3% | 12 | [2026-12-20-auditoria.html](auditorias/2026-12-20-auditoria.html) |
| 2026-12-14 | 14 / 14 | 100.0% | 0 | [2026-12-14-auditoria.html](auditorias/2026-12-14-auditoria.html) |
| 2026-12-13 | 9 / 14 | 64.3% | 2 | [2026-12-13-auditoria.html](auditorias/2026-12-13-auditoria.html) |
| 2026-12-10 | 0 / 14 | 0.0% | 7 | [2026-12-10-auditoria.html](auditorias/2026-12-10-auditoria.html) |

## Rodadas de revisão

| Rodada | Gerada | Registrada | Revisor | Aprovados | Rejeitados | Pendentes |
|---|---|---|---|---|---|---|
| [2026-12-20-r10](revisoes/2026-12-20-r10/) | 2026-12-20 | — | — | — | — | — |
| [2026-12-20-r09](revisoes/2026-12-20-r09/) | 2026-12-20 | — | — | — | — | — |
| [2026-12-14-r08](revisoes/2026-12-14-r08/) | 2026-12-14 | 2026-12-14 | Guilherme | 2 | 0 | 0 |
| [2026-12-13-r07](revisoes/2026-12-13-r07/) | 2026-12-13 | 2026-12-14 | Guilherme | 4 | 0 | 0 |
| [2026-12-13-r06](revisoes/2026-12-13-r06/) | 2026-12-13 | 2026-12-13 | Guilherme | 3 | 0 | 0 |
| [2026-12-13-r05](revisoes/2026-12-13-r05/) | 2026-12-13 | 2026-12-13 | Guilherme | 14 | 0 | 0 |
| [2026-12-11-r04](revisoes/2026-12-11-r04/) | 2026-12-11 | 2026-12-11 | Guilherme | 5 | 0 | 0 |
| [2026-12-10-r03](revisoes/2026-12-10-r03/) | 2026-12-10 | — | — | — | — | — |
| [2026-12-10-r02](revisoes/2026-12-10-r02/) | 2026-12-10 | 2026-12-10 | Guilherme | 18 | 2 | 0 |
| [2026-12-10-r01](revisoes/2026-12-10-r01/) | 2026-12-10 | 2026-12-10 | Guilherme | 17 | 3 | 0 |

<!-- gerado:fim -->
