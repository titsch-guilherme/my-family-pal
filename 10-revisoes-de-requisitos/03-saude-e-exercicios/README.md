---
id: REV-SAU
status: ativo
deriva_de: [01-requisitos-funcionais/03-saude-e-exercicios, 10-revisoes-de-requisitos/README.md]
afeta: [01-requisitos-funcionais/03-saude-e-exercicios, 05-design, 03-arquitetura/01-sistema/02-decisoes-adr]
atualizado: 2026-12-09
---

# Revisões — 03-saude-e-exercicios (`03-saude-e-exercicios`)

Registro das auditorias de prontidão e das rodadas de revisão holística do módulo [`01-requisitos-funcionais/03-saude-e-exercicios`](../../01-requisitos-funcionais/03-saude-e-exercicios/README.md). Processo e comandos: [`../README.md`](../README.md).

- `estado.json`: última decisão de cada item (RF, pergunta, ADR, componente, tela, fluxo), com o histórico e o hash do conteúdo revisado.
- `auditorias/`: um HTML e um JSON por data (o JSON alimenta a evolução).
- `revisoes/AAAA-MM-DD-rNN/`: `revisao.html` gerado para a rodada, `decisoes.json` exportado da página e `resumo.md`.

<!-- gerado:inicio -->

_Seção gerada por `revisao_requisitos.py` em 2026-12-09T18:59:19. Não edite à mão._

## Prontidão atual (2026-12-09)

**0 de 45 RFs prontos para desenvolvimento (0.0%)**; 22 artefatos bloqueando.

| Tipo | Total | Aprovados | Rejeitados na revisão |
|---|---|---|---|
| Requisito | 45 | 0 | 0 |
| Pergunta em aberto | 24 | 6 | 0 |
| ADR | 7 | 5 | 0 |
| Componente | 23 | 16 | 0 |
| Tela | 4 | 0 | 0 |
| Fluxo | 2 | 0 | 0 |

Principais bloqueios:

- Contratos CQRS no catálogo (`03-arquitetura/01-sistema/03-cqrs-e-eventos`) — pendente / lacuna (45 RF)
- Componente Field — alterado depois da aprovação (24 RF)
- Componente SetRow — rascunho (22 RF)
- Componente SegmentedControl — em revisão (21 RF)
- Aprovação dos RFs da capacidade treinos — não aprovados (16 RF)
- Tela TreinosPlano — alterada depois da aprovação (14 RF)
- Componente MuscleMap — rascunho (12 RF)
- Aprovação dos RFs da capacidade execucao-de-treino — não aprovados (10 RF)
- Fluxo 01-montar-plano — rascunho (10 RF)
- Fluxo 02-fazer-treino-guiado — rascunho (10 RF)

## Auditorias

| Data | RFs prontos | % | Bloqueios | Relatório |
|---|---|---|---|---|
| 2026-12-09 | 0 / 45 | 0.0% | 22 | [2026-12-09-auditoria.html](auditorias/2026-12-09-auditoria.html) |

## Rodadas de revisão

| Rodada | Gerada | Registrada | Revisor | Aprovados | Rejeitados | Pendentes |
|---|---|---|---|---|---|---|
| [2026-12-09-r02](revisoes/2026-12-09-r02/) | 2026-12-09 | — | — | — | — | — |
| [2026-12-09-r01](revisoes/2026-12-09-r01/) | 2026-12-09 | 2026-12-09 | Guilherme | 28 | 4 | 77 |

<!-- gerado:fim -->
