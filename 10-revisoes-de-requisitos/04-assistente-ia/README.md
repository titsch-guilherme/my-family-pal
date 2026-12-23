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

_Seção gerada por `revisao_requisitos.py` em 2026-12-22T21:51:15. Não edite à mão._

## Prontidão atual (2026-12-22)

**24 de 60 RFs prontos para desenvolvimento (40.0%)**; 39 artefatos bloqueando.

| Tipo | Total | Aprovados | Rejeitados na revisão |
|---|---|---|---|
| Requisito | 60 | 59 | 0 |
| Pergunta em aberto | 35 | 34 | 0 |
| ADR | 27 | 26 | 0 |
| Componente | 25 | 25 | 0 |
| Tela | 4 | 4 | 0 |

Principais bloqueios:

- ADR-0085 — E2E do MCP para membros e do assistente, isolados do app — proposto (36 RF)
- Aprovação dos RFs da capacidade acesso-por-mcp — não aprovados (1 RF)
- Aprovação dos casos de teste da capacidade acesso-por-mcp — não aprovados (1 RF)
- Casos de teste de RF-IA-CARDAPIO-001 — alterados depois da aprovação (1 RF)
- Casos de teste de RF-IA-CONVERSA-005 — alterados depois da aprovação (1 RF)
- Casos de teste de RF-IA-CONVERSA-007 — alterados depois da aprovação (1 RF)
- Casos de teste de RF-IA-CONVERSA-008 — alterados depois da aprovação (1 RF)
- Casos de teste de RF-IA-CONVERSA-012 — alterados depois da aprovação (1 RF)
- Casos de teste de RF-IA-CONVERSA-016 — alterados depois da aprovação (1 RF)
- Casos de teste de RF-IA-CONVERSA-018 — alterados depois da aprovação (1 RF)

## Auditorias

| Data | RFs prontos | % | Bloqueios | Relatório |
|---|---|---|---|---|
| 2026-12-22 | 59 / 59 | 100.0% | 0 | [2026-12-22-auditoria.html](auditorias/2026-12-22-auditoria.html) |
| 2026-12-14 | 50 / 50 | 100.0% | 0 | [2026-12-14-auditoria.html](auditorias/2026-12-14-auditoria.html) |
| 2026-12-12 | 0 / 37 | 0.0% | 28 | [2026-12-12-auditoria.html](auditorias/2026-12-12-auditoria.html) |

## Rodadas de revisão

| Rodada | Gerada | Registrada | Revisor | Aprovados | Rejeitados | Pendentes |
|---|---|---|---|---|---|---|
| [2026-12-22-r12](revisoes/2026-12-22-r12/) | 2026-12-22 | — | — | — | — | — |
| [2026-12-22-r11](revisoes/2026-12-22-r11/) | 2026-12-22 | 2026-12-22 | Guilherme | 6 | 0 | 0 |
| [2026-12-22-r10](revisoes/2026-12-22-r10/) | 2026-12-22 | 2026-12-22 | Guilherme | 3 | 0 | 0 |
| [2026-12-22-r09](revisoes/2026-12-22-r09/) | 2026-12-22 | 2026-12-22 | Guilherme | 14 | 0 | 0 |
| [2026-12-22-r08](revisoes/2026-12-22-r08/) | 2026-12-22 | 2026-12-22 | Guilherme | 24 | 0 | 0 |
| [2026-12-14-r07](revisoes/2026-12-14-r07/) | 2026-12-14 | 2026-12-14 | Guilherme | 4 | 0 | 0 |
| [2026-12-13-r04](revisoes/2026-12-13-r04/) | 2026-12-13 | 2026-12-13 | Guilherme | 50 | 0 | 0 |
| [2026-12-13-r03](revisoes/2026-12-13-r03/) | 2026-12-13 | 2026-12-13 | Guilherme | 2 | 0 | 0 |
| [2026-12-13-r02](revisoes/2026-12-13-r02/) | 2026-12-13 | 2026-12-13 | Guilherme | 74 | 1 | 0 |
| [2026-12-12-r01](revisoes/2026-12-12-r01/) | 2026-12-12 | 2026-12-13 | Guilherme | 22 | 3 | 43 |

<!-- gerado:fim -->
