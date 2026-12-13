---
id: REV-IA
status: ativo
deriva_de: [01-requisitos-funcionais/04-assistente-ia, 10-revisoes-de-requisitos/README.md]
afeta: [01-requisitos-funcionais/04-assistente-ia, 05-design, 03-arquitetura/01-sistema/02-decisoes-adr]
atualizado: 2026-12-13
---

# Revisões — 04-assistente-ia (`04-assistente-ia`)

Registro das auditorias de prontidão e das rodadas de revisão holística do módulo [`01-requisitos-funcionais/04-assistente-ia`](../../01-requisitos-funcionais/04-assistente-ia/README.md). Processo e comandos: [`../README.md`](../README.md).

- `estado.json`: última decisão de cada item (RF, pergunta, ADR, componente, tela, fluxo), com o histórico e o hash do conteúdo revisado.
- `auditorias/`: um HTML e um JSON por data (o JSON alimenta a evolução).
- `revisoes/AAAA-MM-DD-rNN/`: `revisao.html` gerado para a rodada, `decisoes.json` exportado da página e `resumo.md`.

<!-- gerado:inicio -->

_Seção gerada por `revisao_requisitos.py` em 2026-12-13T09:32:30. Não edite à mão._

## Prontidão atual (2026-12-13)

**11 de 50 RFs prontos para desenvolvimento (22.0%)**; 25 artefatos bloqueando.

| Tipo | Total | Aprovados | Rejeitados na revisão |
|---|---|---|---|
| Requisito | 50 | 50 | 0 |
| Pergunta em aberto | 25 | 25 | 0 |
| ADR | 22 | 13 | 0 |
| Componente | 22 | 19 | 0 |
| Tela | 3 | 0 | 0 |

Principais bloqueios:

- Componente ProposalCard — rascunho; aprovado na revisão, falta mover (34 RF)
- Componente ViewCard — rascunho; aprovado na revisão, falta mover (34 RF)
- Componente WorkoutCoach — rascunho (34 RF)
- Tela Assistente — alterada depois da aprovação (34 RF)
- ADR-0056 — Conversa por fluxo de eventos tipados; cartões são do sistema, não do modelo — proposto; aprovado na revisão, falta propagar (14 RF)
- ADR-0053 — Qualidade do assistente: testes determinísticos para o sistema, telemetria e observabilidade para o modelo — proposto; aprovado na revisão, falta propagar (5 RF)
- ADR-0052 — Laço do agente próprio, em TypeScript, sobre a API Converse — proposto; aprovado na revisão, falta propagar (4 RF)
- ADR-0054 — Propostas do assistente: validadas pelo sistema e salvas de uma vez — proposto; aprovado na revisão, falta propagar (4 RF)
- RF-IA-CONVERSA-014: linha na matriz de rastreabilidade — ausente (1 RF)
- RF-IA-CONVERSA-015: linha na matriz de rastreabilidade — ausente (1 RF)

## Auditorias

| Data | RFs prontos | % | Bloqueios | Relatório |
|---|---|---|---|---|
| 2026-12-12 | 0 / 37 | 0.0% | 28 | [2026-12-12-auditoria.html](auditorias/2026-12-12-auditoria.html) |

## Rodadas de revisão

| Rodada | Gerada | Registrada | Revisor | Aprovados | Rejeitados | Pendentes |
|---|---|---|---|---|---|---|
| [2026-12-13-r03](revisoes/2026-12-13-r03/) | 2026-12-13 | — | — | — | — | — |
| [2026-12-13-r02](revisoes/2026-12-13-r02/) | 2026-12-13 | 2026-12-13 | Guilherme | 74 | 1 | 0 |
| [2026-12-12-r01](revisoes/2026-12-12-r01/) | 2026-12-12 | 2026-12-13 | Guilherme | 22 | 3 | 43 |

<!-- gerado:fim -->
