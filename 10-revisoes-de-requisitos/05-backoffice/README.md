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

_Seção gerada por `revisao_requisitos.py` em 2026-12-13T13:18:14. Não edite à mão._

## Prontidão atual (2026-12-13)

**0 de 57 RFs prontos para desenvolvimento (0.0%)**; 9 artefatos bloqueando.

| Tipo | Total | Aprovados | Rejeitados na revisão |
|---|---|---|---|
| Requisito | 57 | 57 | 0 |
| Pergunta em aberto | 13 | 13 | 0 |
| ADR | 11 | 11 | 0 |

Principais bloqueios:

- Contratos CQRS no catálogo (`03-arquitetura/01-sistema/03-cqrs-e-eventos`) — pendente / lacuna (57 RF)
- Telas da capacidade acoes-de-familia (não desenhadas) — ausentes (9 RF)
- Telas da capacidade api-de-gestao (não desenhadas) — ausentes (9 RF)
- Telas da capacidade acesso-de-operadores (não desenhadas) — ausentes (8 RF)
- Telas da capacidade gestao-de-catalogo-base (não desenhadas) — ausentes (8 RF)
- Telas da capacidade servidor-mcp (não desenhadas) — ausentes (8 RF)
- Telas da capacidade uso-do-assistente (não desenhadas) — ausentes (6 RF)
- Telas da capacidade visao-do-usuario-e-da-familia (não desenhadas) — ausentes (6 RF)
- Telas da capacidade trilha-de-auditoria (não desenhadas) — ausentes (3 RF)

## Auditorias

| Data | RFs prontos | % | Bloqueios | Relatório |
|---|---|---|---|---|
| 2026-12-13 | 0 / 57 | 0.0% | 9 | [2026-12-13-auditoria.html](auditorias/2026-12-13-auditoria.html) |

## Rodadas de revisão

| Rodada | Gerada | Registrada | Revisor | Aprovados | Rejeitados | Pendentes |
|---|---|---|---|---|---|---|
| [2026-12-13-r01](revisoes/2026-12-13-r01/) | 2026-12-13 | 2026-12-13 | Guilherme | 82 | 0 | 0 |
| [2026-12-13-r01](revisoes/2026-12-13-r01/) | 2026-12-13 | 2026-12-13 | Guilherme | 82 | 0 | 0 |
| [2026-12-13-r01](revisoes/2026-12-13-r01/) | 2026-12-13 | 2026-12-13 | Guilherme | 82 | 0 | 0 |

<!-- gerado:fim -->
