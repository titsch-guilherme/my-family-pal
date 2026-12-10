---
id: REV-INI
status: ativo
deriva_de: [01-requisitos-funcionais/07-inicio, 10-revisoes-de-requisitos/README.md]
afeta: [01-requisitos-funcionais/07-inicio, 05-design, 03-arquitetura/01-sistema/02-decisoes-adr]
atualizado: 2026-12-10
---

# Revisões — 07-inicio (`07-inicio`)

Registro das auditorias de prontidão e das rodadas de revisão holística do módulo [`01-requisitos-funcionais/07-inicio`](../../01-requisitos-funcionais/07-inicio/README.md). Processo e comandos: [`../README.md`](../README.md).

- `estado.json`: última decisão de cada item (RF, pergunta, ADR, componente, tela, fluxo), com o histórico e o hash do conteúdo revisado.
- `auditorias/`: um HTML e um JSON por data (o JSON alimenta a evolução).
- `revisoes/AAAA-MM-DD-rNN/`: `revisao.html` gerado para a rodada, `decisoes.json` exportado da página e `resumo.md`.

<!-- gerado:inicio -->

_Seção gerada por `revisao_requisitos.py` em 2026-12-10T17:05:14. Não edite à mão._

## Prontidão atual (2026-12-10)

**0 de 14 RFs prontos para desenvolvimento (0.0%)**; 11 artefatos bloqueando.

| Tipo | Total | Aprovados | Rejeitados na revisão |
|---|---|---|---|
| Requisito | 14 | 8 | 0 |
| Pergunta em aberto | 9 | 3 | 0 |
| ADR | 2 | 1 | 0 |

Principais bloqueios:

- Telas da capacidade resumo-do-dia (não desenhadas) — ausentes (8 RF)
- Contratos CQRS no catálogo (`03-arquitetura/01-sistema/03-cqrs-e-eventos`) — pendente / lacuna (3 RF)
- Telas da capacidade atalhos (não desenhadas) — ausentes (3 RF)
- Telas da capacidade primeiros-passos (não desenhadas) — ausentes (3 RF)
- ADR-0042 — Offline first para exibir, online first para agir — proposto (2 RF)
- Aprovação dos RFs da capacidade resumo-do-dia — não aprovados (1 RF)
- RF-INI-ATALHO-001 — Atalhos no Início — alterado depois da aprovação (1 RF)
- RF-INI-ATALHO-002 — Escolher os atalhos junto com a navegação — alterado depois da aprovação (1 RF)
- RF-INI-ATALHO-003 — Atalhos padrão — alterado depois da aprovação (1 RF)
- RF-INI-RESUMO-002 — Pilha de avisos que pedem ação — alterado depois da aprovação (1 RF)

## Auditorias

| Data | RFs prontos | % | Bloqueios | Relatório |
|---|---|---|---|---|
| 2026-12-10 | 0 / 14 | 0.0% | 11 | [2026-12-10-auditoria.html](auditorias/2026-12-10-auditoria.html) |

## Rodadas de revisão

| Rodada | Gerada | Registrada | Revisor | Aprovados | Rejeitados | Pendentes |
|---|---|---|---|---|---|---|
| [2026-12-10-r03](revisoes/2026-12-10-r03/) | 2026-12-10 | — | — | — | — | — |
| [2026-12-10-r02](revisoes/2026-12-10-r02/) | 2026-12-10 | 2026-12-10 | Guilherme | 18 | 2 | 0 |
| [2026-12-10-r01](revisoes/2026-12-10-r01/) | 2026-12-10 | 2026-12-10 | Guilherme | 17 | 3 | 0 |

<!-- gerado:fim -->
