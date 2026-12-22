---
id: REV-IA
status: ativo
deriva_de: [01-requisitos-funcionais/04-assistente-ia, 10-revisoes-de-requisitos/README.md]
afeta: [01-requisitos-funcionais/04-assistente-ia, 05-design, 03-arquitetura/01-sistema/02-decisoes-adr]
atualizado: 2026-12-22
---

# Revisões — 04-assistente-ia (`04-assistente-ia`)

Registro das auditorias de prontidão e das rodadas de revisão holística do módulo [`01-requisitos-funcionais/04-assistente-ia`](../../01-requisitos-funcionais/04-assistente-ia/README.md). Processo e comandos: [`../README.md`](../README.md).

- `estado.json`: última decisão de cada item (RF, pergunta, ADR, componente, tela, fluxo), com o histórico e o hash do conteúdo revisado.
- `auditorias/`: um HTML e um JSON por data (o JSON alimenta a evolução).
- `revisoes/AAAA-MM-DD-rNN/`: `revisao.html` gerado para a rodada, `decisoes.json` exportado da página e `resumo.md`.

<!-- gerado:inicio -->

_Seção gerada por `revisao_requisitos.py` em 2026-12-22T09:08:03. Não edite à mão._

## Prontidão atual (2026-12-22)

**50 de 59 RFs prontos para desenvolvimento (84.7%)**; 8 artefatos bloqueando.

| Tipo | Total | Aprovados | Rejeitados na revisão |
|---|---|---|---|
| Requisito | 59 | 51 | 0 |
| Pergunta em aberto | 32 | 29 | 0 |
| ADR | 25 | 24 | 0 |
| Componente | 22 | 22 | 0 |
| Tela | 3 | 3 | 0 |

Principais bloqueios:

- Aprovação dos RFs da capacidade acesso-por-mcp — não aprovados (8 RF)
- Aprovação dos casos de teste da capacidade acesso-por-mcp — não aprovados (8 RF)
- ADR-0084 — Servidor MCP para membros: componente próprio, acesso liberado membro a membro e token derivado — proposto (8 RF)
- Telas da capacidade acesso-por-mcp (não desenhadas) — ausentes (5 RF)
- IA-P-30 — O envio de dados de saúde e de dependentes a um cliente de terceiros precisa de validação  — a confirmar (1 RF)
- IA-P-31 — Pausar o assistente de uma pessoa ou família também para o MCP dela? (PQ-422) — a confirmar (1 RF)
- IA-P-32 — Muitas alterações seguidas sem confirmação pedem prévia, como o lote do assistente (`RF-IA — a confirmar (1 RF)
- Telas da capacidade conversacao (não desenhadas) — ausentes (1 RF)

## Auditorias

| Data | RFs prontos | % | Bloqueios | Relatório |
|---|---|---|---|---|
| 2026-12-22 | 50 / 59 | 84.7% | 8 | [2026-12-22-auditoria.html](auditorias/2026-12-22-auditoria.html) |
| 2026-12-14 | 50 / 50 | 100.0% | 0 | [2026-12-14-auditoria.html](auditorias/2026-12-14-auditoria.html) |
| 2026-12-12 | 0 / 37 | 0.0% | 28 | [2026-12-12-auditoria.html](auditorias/2026-12-12-auditoria.html) |

## Rodadas de revisão

| Rodada | Gerada | Registrada | Revisor | Aprovados | Rejeitados | Pendentes |
|---|---|---|---|---|---|---|
| [2026-12-22-r08](revisoes/2026-12-22-r08/) | 2026-12-22 | — | — | — | — | — |
| [2026-12-14-r07](revisoes/2026-12-14-r07/) | 2026-12-14 | 2026-12-14 | Guilherme | 4 | 0 | 0 |
| [2026-12-13-r04](revisoes/2026-12-13-r04/) | 2026-12-13 | 2026-12-13 | Guilherme | 50 | 0 | 0 |
| [2026-12-13-r03](revisoes/2026-12-13-r03/) | 2026-12-13 | 2026-12-13 | Guilherme | 2 | 0 | 0 |
| [2026-12-13-r02](revisoes/2026-12-13-r02/) | 2026-12-13 | 2026-12-13 | Guilherme | 74 | 1 | 0 |
| [2026-12-12-r01](revisoes/2026-12-12-r01/) | 2026-12-12 | 2026-12-13 | Guilherme | 22 | 3 | 43 |

<!-- gerado:fim -->
