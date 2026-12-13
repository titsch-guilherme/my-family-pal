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

_Seção gerada por `revisao_requisitos.py` em 2026-12-13T08:18:44. Não edite à mão._

## Prontidão atual (2026-12-13)

**0 de 37 RFs prontos para desenvolvimento (0.0%)**; 18 artefatos bloqueando.

| Tipo | Total | Aprovados | Rejeitados na revisão |
|---|---|---|---|
| Requisito | 37 | 0 | 0 |
| Pergunta em aberto | 19 | 19 | 1 |
| ADR | 17 | 11 | 1 |
| Componente | 16 | 15 | 0 |
| Tela | 3 | 0 | 0 |

Principais bloqueios:

- Componente ProposalCard — rascunho; aprovado na revisão, falta mover (21 RF)
- Tela Assistente — rascunho; aprovada na revisão, falta mover (21 RF)
- Aprovação dos RFs da capacidade confirmacoes-e-limites — não aprovados (14 RF)
- ADR-0056 — Conversa por fluxo de eventos tipados; cartões são do sistema, não do modelo — proposto; aprovado na revisão, falta propagar (14 RF)
- Aprovação dos RFs da capacidade conversacao — não aprovados (13 RF)
- Aprovação dos RFs da capacidade catalogo-de-ferramentas — não aprovados (6 RF)
- ADR-0053 — Avaliação do assistente como contexto de qualidade próprio, separado dos testes determinísticos — proposto (5 RF)
- ADR-0052 — Laço do agente próprio, em TypeScript, sobre a API Converse — proposto; aprovado na revisão, falta propagar (4 RF)
- ADR-0054 — Propostas do assistente: validadas pelo sistema e salvas de uma vez — proposto; aprovado na revisão, falta propagar (4 RF)
- IA-P-08 — Entradas por voz, foto e código de barras? — decidida na rodada 2026-12-12-r01; falta registrar no módulo e ajustar os RFs (2 RF)

## Auditorias

| Data | RFs prontos | % | Bloqueios | Relatório |
|---|---|---|---|---|
| 2026-12-12 | 0 / 37 | 0.0% | 28 | [2026-12-12-auditoria.html](auditorias/2026-12-12-auditoria.html) |

## Rodadas de revisão

| Rodada | Gerada | Registrada | Revisor | Aprovados | Rejeitados | Pendentes |
|---|---|---|---|---|---|---|
| [2026-12-12-r01](revisoes/2026-12-12-r01/) | 2026-12-12 | 2026-12-13 | Guilherme | 22 | 3 | 43 |

<!-- gerado:fim -->
