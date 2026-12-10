---
id: REV-APP
status: ativo
deriva_de: [01-requisitos-funcionais/00-compartilhado, 10-revisoes-de-requisitos/README.md]
afeta: [01-requisitos-funcionais/00-compartilhado, 05-design, 03-arquitetura/01-sistema/02-decisoes-adr]
atualizado: 2026-12-10
---

# Revisões — 00-compartilhado (`00-compartilhado`)

Registro das auditorias de prontidão e das rodadas de revisão holística do módulo [`01-requisitos-funcionais/00-compartilhado`](../../01-requisitos-funcionais/00-compartilhado/README.md). Processo e comandos: [`../README.md`](../README.md).

- `estado.json`: última decisão de cada item (RF, pergunta, ADR, componente, tela, fluxo), com o histórico e o hash do conteúdo revisado.
- `auditorias/`: um HTML e um JSON por data (o JSON alimenta a evolução).
- `revisoes/AAAA-MM-DD-rNN/`: `revisao.html` gerado para a rodada, `decisoes.json` exportado da página e `resumo.md`.

<!-- gerado:inicio -->

_Seção gerada por `revisao_requisitos.py` em 2026-12-10T17:05:14. Não edite à mão._

## Prontidão atual (2026-12-10)

**0 de 15 RFs prontos para desenvolvimento (0.0%)**; 8 artefatos bloqueando.

| Tipo | Total | Aprovados | Rejeitados na revisão |
|---|---|---|---|
| Requisito | 15 | 9 | 0 |
| Pergunta em aberto | 10 | 1 | 0 |
| ADR | 3 | 2 | 0 |

Principais bloqueios:

- Telas da capacidade navegacao-principal (não desenhadas) — ausentes (10 RF)
- ADR-0042 — Offline first para exibir, online first para agir — proposto (6 RF)
- Aprovação dos RFs da capacidade dados-e-conexao — não aprovados (5 RF)
- Telas da capacidade dados-e-conexao (não desenhadas) — ausentes (5 RF)
- APP-P-09 — No computador (`web-app` em janela `expanded` ou maior, com mouse), como o membro força a  — a confirmar (1 RF)
- APP-P-10 — Quando a tela avisa que o dado pode estar desatualizado, com conexão? — a confirmar (1 RF)
- RF-APP-NAV-010 — Ordem dos destinos configurável e item "Mais" — alterado depois da aprovação (1 RF)
- ADR-0038 (arquivo não encontrado) — ausente (1 RF)

## Auditorias

| Data | RFs prontos | % | Bloqueios | Relatório |
|---|---|---|---|---|
| 2026-12-10 | 0 / 15 | 0.0% | 8 | [2026-12-10-auditoria.html](auditorias/2026-12-10-auditoria.html) |

## Rodadas de revisão

| Rodada | Gerada | Registrada | Revisor | Aprovados | Rejeitados | Pendentes |
|---|---|---|---|---|---|---|
| [2026-12-10-r03](revisoes/2026-12-10-r03/) | 2026-12-10 | — | — | — | — | — |
| [2026-12-10-r02](revisoes/2026-12-10-r02/) | 2026-12-10 | 2026-12-10 | Guilherme | 9 | 1 | 0 |
| [2026-12-10-r01](revisoes/2026-12-10-r01/) | 2026-12-10 | 2026-12-10 | Guilherme | 13 | 4 | 0 |

<!-- gerado:fim -->
