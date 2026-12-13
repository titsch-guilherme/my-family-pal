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

_Seção gerada por `revisao_requisitos.py` em 2026-12-13T09:07:45. Não edite à mão._

## Prontidão atual (2026-12-13)

**0 de 50 RFs prontos para desenvolvimento (0.0%)**; 39 artefatos bloqueando.

| Tipo | Total | Aprovados | Rejeitados na revisão |
|---|---|---|---|
| Requisito | 50 | 0 | 0 |
| Pergunta em aberto | 25 | 19 | 0 |
| ADR | 22 | 13 | 0 |
| Componente | 22 | 19 | 0 |
| Tela | 3 | 0 | 0 |

Principais bloqueios:

- Componente ProposalCard — rascunho; aprovado na revisão, falta mover (34 RF)
- Componente ViewCard — rascunho (34 RF)
- Componente WorkoutCoach — rascunho (34 RF)
- Tela Assistente — alterada depois da aprovação (34 RF)
- Aprovação dos RFs da capacidade conversacao — não aprovados (17 RF)
- Aprovação dos RFs da capacidade confirmacoes-e-limites — não aprovados (15 RF)
- ADR-0056 — Conversa por fluxo de eventos tipados; cartões são do sistema, não do modelo — proposto; aprovado na revisão, falta propagar (14 RF)
- Aprovação dos RFs da capacidade acompanhamento-de-treino — não aprovados (8 RF)
- Aprovação dos RFs da capacidade catalogo-de-ferramentas — não aprovados (6 RF)
- ADR-0053 — Qualidade do assistente: testes determinísticos para o sistema, telemetria e observabilidade para o modelo — proposto (5 RF)

## Auditorias

| Data | RFs prontos | % | Bloqueios | Relatório |
|---|---|---|---|---|
| 2026-12-12 | 0 / 37 | 0.0% | 28 | [2026-12-12-auditoria.html](auditorias/2026-12-12-auditoria.html) |

## Rodadas de revisão

| Rodada | Gerada | Registrada | Revisor | Aprovados | Rejeitados | Pendentes |
|---|---|---|---|---|---|---|
| [2026-12-13-r02](revisoes/2026-12-13-r02/) | 2026-12-13 | — | — | — | — | — |
| [2026-12-12-r01](revisoes/2026-12-12-r01/) | 2026-12-12 | 2026-12-13 | Guilherme | 22 | 3 | 43 |

<!-- gerado:fim -->
