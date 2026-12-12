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

_Seção gerada por `revisao_requisitos.py` em 2026-12-12T15:50:43. Não edite à mão._

## Prontidão atual (2026-12-12)

**0 de 71 RFs prontos para desenvolvimento (0.0%)**; 39 artefatos bloqueando.

| Tipo | Total | Aprovados | Rejeitados na revisão |
|---|---|---|---|
| Requisito | 71 | 58 | 0 |
| Pergunta em aberto | 36 | 11 | 0 |
| ADR | 13 | 7 | 2 |
| Componente | 28 | 21 | 0 |
| Tela | 7 | 0 | 0 |
| Fluxo | 3 | 0 | 0 |

Principais bloqueios:

- ADR-0047 — Valores nutricionais por 100 g ou 100 mL, medidas convertidas no serviço e valores congelados no registro — proposto (54 RF)
- Componente MacroSplit — rascunho; aprovado na revisão, falta mover (51 RF)
- Componente NutritionFacts — rascunho; aprovado na revisão, falta mover (41 RF)
- Componente FoodItem — alterado depois da aprovação (30 RF)
- Fluxo 01-registrar-no-diario — rascunho (27 RF)
- Fluxo 03-meta-restricoes-e-catalogo — rascunho (21 RF)
- Fluxo 02-planejar-a-semana — alterado depois da aprovação (20 RF)
- ADR-0046 — Catálogo base de alimentos: cópia própria e versionada, USDA FoodData Central e Open Food Facts (banco separado sob ODbL) — alterado depois da aprovação (17 RF)
- ADR-0050 — Geração do cardápio por otimização determinística no serviço; o assistente só pede e explica — proposto; aprovado na revisão, falta propagar (17 RF)
- Componente EnergySummaryCompact — rascunho (16 RF)

## Auditorias

| Data | RFs prontos | % | Bloqueios | Relatório |
|---|---|---|---|---|
| 2026-12-12 | 0 / 71 | 0.0% | 39 | [2026-12-12-auditoria.html](auditorias/2026-12-12-auditoria.html) |

## Rodadas de revisão

| Rodada | Gerada | Registrada | Revisor | Aprovados | Rejeitados | Pendentes |
|---|---|---|---|---|---|---|
| [2026-12-12-r03](revisoes/2026-12-12-r03/) | 2026-12-12 | — | — | — | — | — |
| [2026-12-12-r02](revisoes/2026-12-12-r02/) | 2026-12-12 | 2026-12-12 | Guilherme | 99 | 7 | 2 |
| [2026-12-12-r01](revisoes/2026-12-12-r01/) | 2026-12-12 | 2026-12-12 | Guilherme | 25 | 9 | 104 |
| [2026-12-12-r01](revisoes/2026-12-12-r01/) | 2026-12-12 | 2026-12-12 | Guilherme | 25 | 9 | 104 |

<!-- gerado:fim -->
