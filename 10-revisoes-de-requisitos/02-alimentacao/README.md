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

_Seção gerada por `revisao_requisitos.py` em 2026-12-12T01:10:41. Não edite à mão._

## Prontidão atual (2026-12-12)

**0 de 72 RFs prontos para desenvolvimento (0.0%)**; 64 artefatos bloqueando.

| Tipo | Total | Aprovados | Rejeitados na revisão |
|---|---|---|---|
| Requisito | 72 | 0 | 0 |
| Pergunta em aberto | 36 | 5 | 0 |
| ADR | 13 | 7 | 0 |
| Componente | 27 | 20 | 0 |
| Tela | 7 | 0 | 0 |
| Fluxo | 3 | 0 | 0 |

Principais bloqueios:

- ADR-0047 — Valores nutricionais por 100 g ou 100 mL, medidas convertidas no serviço e valores congelados no registro — proposto (54 RF)
- Componente MacroSplit — rascunho (52 RF)
- Componente NutritionFacts — rascunho (42 RF)
- Componente Fab — alterado depois da aprovação (34 RF)
- Componente FoodItem — rascunho (31 RF)
- Componente EnergySummary — rascunho (27 RF)
- Fluxo 01-registrar-no-diario — rascunho (27 RF)
- Fluxo 02-planejar-a-semana — rascunho (22 RF)
- Fluxo 03-meta-restricoes-e-catalogo — rascunho (21 RF)
- ADR-0050 — Geração do cardápio por otimização determinística no serviço; o assistente só pede e explica — proposto (18 RF)

## Auditorias

| Data | RFs prontos | % | Bloqueios | Relatório |
|---|---|---|---|---|
| 2026-12-12 | 0 / 72 | 0.0% | 64 | [2026-12-12-auditoria.html](auditorias/2026-12-12-auditoria.html) |

## Rodadas de revisão

| Rodada | Gerada | Registrada | Revisor | Aprovados | Rejeitados | Pendentes |
|---|---|---|---|---|---|---|
| [2026-12-12-r01](revisoes/2026-12-12-r01/) | 2026-12-12 | — | — | — | — | — |
| [2026-12-12-r01](revisoes/2026-12-12-r01/) | 2026-12-12 | — | — | — | — | — |

<!-- gerado:fim -->
