---
id: REV-SAU
status: ativo
deriva_de: [01-requisitos-funcionais/03-saude-e-exercicios, 10-revisoes-de-requisitos/README.md]
afeta: [01-requisitos-funcionais/03-saude-e-exercicios, 05-design, 03-arquitetura/01-sistema/02-decisoes-adr]
atualizado: 2026-12-10
---

# Revisões — 03-saude-e-exercicios (`03-saude-e-exercicios`)

Registro das auditorias de prontidão e das rodadas de revisão holística do módulo [`01-requisitos-funcionais/03-saude-e-exercicios`](../../01-requisitos-funcionais/03-saude-e-exercicios/README.md). Processo e comandos: [`../README.md`](../README.md).

- `estado.json`: última decisão de cada item (RF, pergunta, ADR, componente, tela, fluxo), com o histórico e o hash do conteúdo revisado.
- `auditorias/`: um HTML e um JSON por data (o JSON alimenta a evolução).
- `revisoes/AAAA-MM-DD-rNN/`: `revisao.html` gerado para a rodada, `decisoes.json` exportado da página e `resumo.md`.

<!-- gerado:inicio -->

_Seção gerada por `revisao_requisitos.py` em 2026-12-10T01:21:09. Não edite à mão._

## Prontidão atual (2026-12-10)

**0 de 47 RFs prontos para desenvolvimento (0.0%)**; 8 artefatos bloqueando.

| Tipo | Total | Aprovados | Rejeitados na revisão |
|---|---|---|---|
| Requisito | 47 | 43 | 0 |
| Pergunta em aberto | 25 | 6 | 0 |
| ADR | 7 | 6 | 0 |
| Componente | 23 | 23 | 0 |
| Tela | 4 | 4 | 0 |
| Fluxo | 2 | 2 | 0 |

Principais bloqueios:

- Contratos CQRS no catálogo (`03-arquitetura/01-sistema/03-cqrs-e-eventos`) — pendente / lacuna (47 RF)
- Artefato ART-MEDIDAS — Catálogo de medidas corporais — `rascunho` (9 RF)
- Telas da capacidade progresso (não desenhadas) — ausentes (8 RF)
- Telas da capacidade objetivos (não desenhadas) — ausentes (7 RF)
- Aprovação dos RFs da capacidade progresso — não aprovados (2 RF)
- SAU-P-25 — O app calcula o % de gordura corporal a partir das dobras? — a confirmar (1 RF)
- RF-SAU-EXECUCAO-004 — Timer de descanso — alterado depois da aprovação (1 RF)
- RF-SAU-OBJETIVO-002 — Criar objetivo — alterado depois da aprovação (1 RF)

## Auditorias

| Data | RFs prontos | % | Bloqueios | Relatório |
|---|---|---|---|---|
| 2026-12-10 | 0 / 47 | 0.0% | 8 | [2026-12-10-auditoria.html](auditorias/2026-12-10-auditoria.html) |
| 2026-12-09 | 0 / 45 | 0.0% | 22 | [2026-12-09-auditoria.html](auditorias/2026-12-09-auditoria.html) |

## Rodadas de revisão

| Rodada | Gerada | Registrada | Revisor | Aprovados | Rejeitados | Pendentes |
|---|---|---|---|---|---|---|
| [2026-12-10-r03](revisoes/2026-12-10-r03/) | 2026-12-10 | — | — | — | — | — |
| [2026-12-09-r02](revisoes/2026-12-09-r02/) | 2026-12-09 | 2026-12-10 | Guilherme | 65 | 2 | 0 |
| [2026-12-09-r01](revisoes/2026-12-09-r01/) | 2026-12-09 | 2026-12-09 | Guilherme | 28 | 4 | 77 |

<!-- gerado:fim -->
