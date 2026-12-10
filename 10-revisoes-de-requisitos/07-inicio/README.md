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

_Seção gerada por `revisao_requisitos.py` em 2026-12-10T16:13:38. Não edite à mão._

## Prontidão atual (2026-12-10)

**0 de 11 RFs prontos para desenvolvimento (0.0%)**; 6 artefatos bloqueando.

| Tipo | Total | Aprovados | Rejeitados na revisão |
|---|---|---|---|
| Requisito | 11 | 11 | 0 |
| Pergunta em aberto | 6 | 6 | 3 |
| ADR | 1 | 1 | 0 |

Principais bloqueios:

- Telas da capacidade resumo-do-dia (não desenhadas) — ausentes (8 RF)
- INI-P-01 — Quais são os primeiros passos e quando somem? — decidida na rodada 2026-12-10-r01; falta registrar no módulo e ajustar os RFs (3 RF)
- Contratos CQRS no catálogo (`03-arquitetura/01-sistema/03-cqrs-e-eventos`) — pendente / lacuna (3 RF)
- Telas da capacidade primeiros-passos (não desenhadas) — ausentes (3 RF)
- INI-P-02 — Que avisos que pedem ação o Início mostra, e em que ordem, se houver mais de um? — decidida na rodada 2026-12-10-r01; falta registrar no módulo e ajustar os RFs (1 RF)
- INI-P-03 — A próxima refeição mostra o horário? O cardápio hoje não tem horário de refeição — decidida na rodada 2026-12-10-r01; falta registrar no módulo e ajustar os RFs (1 RF)

## Auditorias

| Data | RFs prontos | % | Bloqueios | Relatório |
|---|---|---|---|---|
| 2026-12-10 | 0 / 11 | 0.0% | 11 | [2026-12-10-auditoria.html](auditorias/2026-12-10-auditoria.html) |

## Rodadas de revisão

| Rodada | Gerada | Registrada | Revisor | Aprovados | Rejeitados | Pendentes |
|---|---|---|---|---|---|---|
| [2026-12-10-r01](revisoes/2026-12-10-r01/) | 2026-12-10 | 2026-12-10 | Guilherme | 17 | 3 | 0 |

<!-- gerado:fim -->
