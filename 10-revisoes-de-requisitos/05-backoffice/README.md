---
id: REV-BKO
status: ativo
deriva_de: [01-requisitos-funcionais/05-backoffice, 10-revisoes-de-requisitos/README.md]
afeta: [01-requisitos-funcionais/05-backoffice, 05-design, 03-arquitetura/01-sistema/02-decisoes-adr]
atualizado: 2026-12-22
---

# Revisões — 05-backoffice (`05-backoffice`)

Registro das auditorias de prontidão e das rodadas de revisão holística do módulo [`01-requisitos-funcionais/05-backoffice`](../../01-requisitos-funcionais/05-backoffice/README.md). Processo e comandos: [`../README.md`](../README.md).

- `estado.json`: última decisão de cada item (RF, pergunta, ADR, componente, tela, fluxo), com o histórico e o hash do conteúdo revisado.
- `auditorias/`: um HTML e um JSON por data (o JSON alimenta a evolução).
- `revisoes/AAAA-MM-DD-rNN/`: `revisao.html` gerado para a rodada, `decisoes.json` exportado da página e `resumo.md`.

<!-- gerado:inicio -->

_Seção gerada por `revisao_requisitos.py` em 2026-12-22T09:07:25. Não edite à mão._

## Prontidão atual (2026-12-22)

**57 de 62 RFs prontos para desenvolvimento (91.9%)**; 5 artefatos bloqueando.

| Tipo | Total | Aprovados | Rejeitados na revisão |
|---|---|---|---|
| Requisito | 62 | 59 | 0 |
| Pergunta em aberto | 13 | 13 | 0 |
| ADR | 13 | 12 | 0 |
| Componente | 16 | 16 | 0 |
| Tela | 9 | 9 | 0 |
| Fluxo | 3 | 3 | 0 |

Principais bloqueios:

- Aprovação dos RFs da capacidade acesso-mcp-de-membros — não aprovados (3 RF)
- Aprovação dos casos de teste da capacidade acesso-mcp-de-membros — não aprovados (3 RF)
- ADR-0084 — Servidor MCP para membros: componente próprio, acesso liberado membro a membro e token derivado — proposto (3 RF)
- Telas da capacidade acesso-mcp-de-membros (não desenhadas) — ausentes (3 RF)
- Telas da capacidade uso-do-assistente (não desenhadas) — ausentes (2 RF)

## Auditorias

| Data | RFs prontos | % | Bloqueios | Relatório |
|---|---|---|---|---|
| 2026-12-22 | 57 / 62 | 91.9% | 5 | [2026-12-22-auditoria.html](auditorias/2026-12-22-auditoria.html) |
| 2026-12-14 | 57 / 57 | 100.0% | 0 | [2026-12-14-auditoria.html](auditorias/2026-12-14-auditoria.html) |
| 2026-12-13 | 57 / 57 | 100.0% | 0 | [2026-12-13-auditoria.html](auditorias/2026-12-13-auditoria.html) |

## Rodadas de revisão

| Rodada | Gerada | Registrada | Revisor | Aprovados | Rejeitados | Pendentes |
|---|---|---|---|---|---|---|
| [2026-12-22-r06](revisoes/2026-12-22-r06/) | 2026-12-22 | — | — | — | — | — |
| [2026-12-14-r05](revisoes/2026-12-14-r05/) | 2026-12-14 | 2026-12-14 | Guilherme | 6 | 0 | 0 |
| [2026-12-14-r04](revisoes/2026-12-14-r04/) | 2026-12-14 | 2026-12-14 | Guilherme | 1 | 0 | 0 |
| [2026-12-13-r03](revisoes/2026-12-13-r03/) | 2026-12-13 | 2026-12-13 | Guilherme | 57 | 0 | 0 |
| [2026-12-13-r02](revisoes/2026-12-13-r02/) | 2026-12-13 | 2026-12-13 | Guilherme | 14 | 0 | 0 |
| [2026-12-13-r01](revisoes/2026-12-13-r01/) | 2026-12-13 | 2026-12-13 | Guilherme | 82 | 0 | 0 |
| [2026-12-13-r01](revisoes/2026-12-13-r01/) | 2026-12-13 | 2026-12-13 | Guilherme | 82 | 0 | 0 |
| [2026-12-13-r01](revisoes/2026-12-13-r01/) | 2026-12-13 | 2026-12-13 | Guilherme | 82 | 0 | 0 |

<!-- gerado:fim -->
