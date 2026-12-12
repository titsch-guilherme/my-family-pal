---
id: REV-ALI
status: ativo
deriva_de: [01-requisitos-funcionais/02-alimentacao, 10-revisoes-de-requisitos/README.md]
afeta: [01-requisitos-funcionais/02-alimentacao, 05-design, 03-arquitetura/01-sistema/02-decisoes-adr]
atualizado: 2026-12-12
---

# Revisões — 02-alimentacao (`02-alimentacao`)

Registro das auditorias de prontidão e das rodadas de revisão holística do módulo [`01-requisitos-funcionais/02-alimentacao`](../../01-requisitos-funcionais/02-alimentacao/README.md). Processo e comandos: [`../README.md`](../README.md).

- `estado.json`: última decisão de cada item (RF, pergunta, ADR, componente, tela, fluxo), com o histórico e o hash do conteúdo revisado.
- `auditorias/`: um HTML e um JSON por data (o JSON alimenta a evolução).
- `revisoes/AAAA-MM-DD-rNN/`: `revisao.html` gerado para a rodada, `decisoes.json` exportado da página e `resumo.md`.

<!-- gerado:inicio -->

_Seção gerada por `revisao_requisitos.py` em 2026-12-12T00:42:55. Não edite à mão._

## Prontidão atual (2026-12-12)

**0 de 68 RFs prontos para desenvolvimento (0.0%)**; 80 artefatos bloqueando.

| Tipo | Total | Aprovados | Rejeitados na revisão |
|---|---|---|---|
| Requisito | 68 | 0 | 0 |
| Pergunta em aberto | 33 | 5 | 0 |
| ADR | 8 | 7 | 0 |

Principais bloqueios:

- Contratos CQRS no catálogo (`03-arquitetura/01-sistema/03-cqrs-e-eventos`) — pendente / lacuna (34 RF)
- Aprovação dos RFs da capacidade catalogo-de-alimentos — não aprovados (16 RF)
- Telas da capacidade catalogo-de-alimentos (não desenhadas) — ausentes (15 RF)
- Aprovação dos RFs da capacidade diario-alimentar — não aprovados (13 RF)
- Telas da capacidade diario-alimentar (não desenhadas) — ausentes (13 RF)
- Aprovação dos RFs da capacidade cardapio-semanal — não aprovados (12 RF)
- Aprovação dos RFs da capacidade macros-por-membro — não aprovados (12 RF)
- Telas da capacidade cardapio-semanal (não desenhadas) — ausentes (12 RF)
- Telas da capacidade macros-por-membro (não desenhadas) — ausentes (10 RF)
- Aprovação dos RFs da capacidade catalogo-de-receitas — não aprovados (9 RF)

## Auditorias

| Data | RFs prontos | % | Bloqueios | Relatório |
|---|---|---|---|---|
| 2026-12-12 | 0 / 68 | 0.0% | 80 | [2026-12-12-auditoria.html](auditorias/2026-12-12-auditoria.html) |

<!-- gerado:fim -->
