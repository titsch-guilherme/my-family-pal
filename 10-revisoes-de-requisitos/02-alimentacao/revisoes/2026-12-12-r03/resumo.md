---
id: REV-ALI-2026-12-12-r03
status: registrado
deriva_de: [10-revisoes-de-requisitos/02-alimentacao/revisoes/2026-12-12-r03/decisoes.json]
afeta: [01-requisitos-funcionais/02-alimentacao]
atualizado: 2026-12-12
---

# Rodada 2026-12-12-r03 — 02-alimentacao

Revisor: **Guilherme** · exportado em 2026-12-13T00:48:08Z · registrado em 2026-12-12T20:43:56

Resultado: **32 aprovados**, **2 rejeitados (retrabalho)**, 0 sem decisão, de 34 itens.

> Decisões dadas pelo responsável no thread do projeto em 2026-12-13 (mensagem: "adr-47 remover foto da receita, adr-0024 adiar, remover qualquer dependencia de LLM, fora isso todos os pontos estao aprovados"); arquivo montado a partir de itens.json da rodada.

## Retrabalho (rejeitados)

| Tipo | Item | Título | Feedback |
|---|---|---|---|
| ADR | ADR-0024 | Provedor de LLM: Amazon Bedrock (proposto) | adiar, remover qualquer dependencia de LLM |
| ADR | ADR-0047 | Valores nutricionais por 100 g ou 100 mL, medidas convertidas no serviço e valores congelados no registro | remover foto da receita |

## Aprovados

| Tipo | Item | Título | Feedback |
|---|---|---|---|
| Módulo | MOD-ALI | 02-alimentacao | — |
| Requisito | RF-ALI-CARDAPIO-002 | Gerar o cardápio da semana | — |
| Requisito | RF-ALI-CARDAPIO-011 | Consultar o cardápio de hoje | — |
| Capacidade | CAP-ALI-CARDAPIO | cardapio-semanal | — |
| Requisito | RF-ALI-ALIMENTO-012 | Categoria do alimento | — |
| Requisito | RF-ALI-ALIMENTO-017 | Gerar o catálogo inicial de alimentos (carga única) | — |
| Capacidade | CAP-ALI-ALIMENTO | catalogo-de-alimentos | — |
| Requisito | RF-ALI-RECEITA-001 | Listar e buscar receitas da família | — |
| Requisito | RF-ALI-RECEITA-002 | Ver receita | — |
| Requisito | RF-ALI-RECEITA-003 | Criar receita | — |
| Capacidade | CAP-ALI-RECEITA | catalogo-de-receitas | — |
| Requisito | RF-ALI-DIARIO-001 | Ver o diário do dia | — |
| Requisito | RF-ALI-DIARIO-003 | Registrar um alimento numa refeição | — |
| Requisito | RF-ALI-DIARIO-005 | Registrar uma receita da família | — |
| Requisito | RF-ALI-DIARIO-014 | Resumo do dia: consumido, restante e por macro | — |
| Capacidade | CAP-ALI-DIARIO | diario-alimentar | — |
| Requisito | RF-ALI-MACRO-006 | Adulto vê e edita a meta de outro adulto (sem delegação) | — |
| Capacidade | CAP-ALI-MACRO | macros-por-membro | — |
| Requisito | RF-ALI-RESTRICAO-004 | Cardápio respeita as restrições de quem come | — |
| Capacidade | CAP-ALI-RESTRICAO | preferencias-e-restricoes | — |
| Tela | alimentacao/AdicionarAlimento | Adicionar alimento | — |
| Tela | alimentacao/Alimentos | Alimentos | — |
| Tela | alimentacao/Cardapio | Cardápio | — |
| Tela | alimentacao/Diario | Diário | — |
| Tela | alimentacao/MetaNutricional | Meta nutricional | — |
| Tela | alimentacao/Receitas | Receitas | — |
| Tela | alimentacao/Restricoes | Dieta e alergias | — |
| Fluxo | alimentacao/02-planejar-a-semana | Fluxo 02. Planejar a semana da família | — |
| Componente | EnergySummary | EnergySummary | — |
| Componente | EnergySummaryCompact | EnergySummaryCompact | — |
| Componente | FoodItem | FoodItem | — |
| ADR | ADR-0046 | Catálogo base de alimentos: cópia própria e versionada, USDA FoodData Central e Open Food Facts (banco separado sob ODbL) | — |

