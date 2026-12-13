---
id: REV-BKO
status: ativo
deriva_de: [01-requisitos-funcionais/05-backoffice, 10-revisoes-de-requisitos/README.md]
afeta: [01-requisitos-funcionais/05-backoffice, 05-design, 03-arquitetura/01-sistema/02-decisoes-adr]
atualizado: 2026-12-13
---

# Revisões — 05-backoffice (`05-backoffice`)

Registro das auditorias de prontidão e das rodadas de revisão holística do módulo [`01-requisitos-funcionais/05-backoffice`](../../01-requisitos-funcionais/05-backoffice/README.md). Processo e comandos: [`../README.md`](../README.md).

- `estado.json`: última decisão de cada item (RF, pergunta, ADR, componente, tela, fluxo), com o histórico e o hash do conteúdo revisado.
- `auditorias/`: um HTML e um JSON por data (o JSON alimenta a evolução).
- `revisoes/AAAA-MM-DD-rNN/`: `revisao.html` gerado para a rodada, `decisoes.json` exportado da página e `resumo.md`.

<!-- gerado:inicio -->

_Seção gerada por `revisao_requisitos.py` em 2026-12-13T09:03:25. Não edite à mão._

## Prontidão atual (2026-12-13)

**0 de 57 RFs prontos para desenvolvimento (0.0%)**; 32 artefatos bloqueando.

| Tipo | Total | Aprovados | Rejeitados na revisão |
|---|---|---|---|
| Requisito | 57 | 0 | 0 |
| Pergunta em aberto | 13 | 1 | 0 |
| ADR | 9 | 6 | 0 |

Principais bloqueios:

- Contratos CQRS no catálogo (`03-arquitetura/01-sistema/03-cqrs-e-eventos`) — pendente / lacuna (57 RF)
- ADR-0061 — API de gestão: contrato administrativo único, espelho dos comandos do app e lotes assíncronos — proposto (41 RF)
- ADR-0060 — Identidade dos operadores: pool do backoffice com SSO entre canais, passkey preferida e MFA obrigatório — proposto (34 RF)
- Aprovação dos RFs da capacidade acoes-de-familia — não aprovados (9 RF)
- Aprovação dos RFs da capacidade api-de-gestao — não aprovados (9 RF)
- Telas da capacidade acoes-de-familia (não desenhadas) — ausentes (9 RF)
- Telas da capacidade api-de-gestao (não desenhadas) — ausentes (9 RF)
- Aprovação dos RFs da capacidade acesso-de-operadores — não aprovados (8 RF)
- Aprovação dos RFs da capacidade gestao-de-catalogo-base — não aprovados (8 RF)
- Aprovação dos RFs da capacidade servidor-mcp — não aprovados (8 RF)

## Auditorias

| Data | RFs prontos | % | Bloqueios | Relatório |
|---|---|---|---|---|
| 2026-12-13 | 0 / 57 | 0.0% | 32 | [2026-12-13-auditoria.html](auditorias/2026-12-13-auditoria.html) |

## Rodadas de revisão

| Rodada | Gerada | Registrada | Revisor | Aprovados | Rejeitados | Pendentes |
|---|---|---|---|---|---|---|
| [2026-12-13-r01](revisoes/2026-12-13-r01/) | 2026-12-13 | — | — | — | — | — |
| [2026-12-13-r01](revisoes/2026-12-13-r01/) | 2026-12-13 | — | — | — | — | — |
| [2026-12-13-r01](revisoes/2026-12-13-r01/) | 2026-12-13 | — | — | — | — | — |

<!-- gerado:fim -->
