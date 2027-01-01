---
id: CAP-ALI-DIARIO
status: aprovado   # aprovado na r03 (2026-12-13)
deriva_de: [01-requisitos-funcionais/02-alimentacao, 01-requisitos-funcionais/07-inicio/capacidades/resumo-do-dia, 98-prompt/2026-12-12-001-alimentacao-lifesum.md]
afeta: [app-android, app-ios, web-app, api-agente, servico-alimentacao]
atualizado: 2027-01-01
---

# diario-alimentar

## Resumo

O **diário alimentar** é o registro do que **cada membro comeu**, por dia e por refeição. Ele fecha o ciclo do cardápio: o cardápio diz o que a família **planejou** comer; o diário guarda o que cada um **comeu de fato** e compara com a meta diária de calorias e macros do membro. O registro pode vir do catálogo de alimentos (busca, código de barras, favoritos, recentes), de uma receita da família, da refeição planejada no cardápio com um toque ("Comi o planejado") ou de calorias rápidas.

Referência de funcionalidade: o diário do Lifesum (dia com as refeições, data navegável, faixa recomendada por refeição, "Track" no detalhe do alimento). O visual segue o design system do My Family Pal, não o do Lifesum. **Toda a capacidade é sugestão a confirmar** ((decidido em 2026-12-12, ALI-P-21)): até a decisão, o módulo seguia só o planejamento.

**Dado de saúde** (e de dependente): `02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade`.

## Atores

Membro adulto (o próprio diário e, pela regra de adultos, o de outro adulto (decidido em 2026-12-12, ALI-P-22)); responsável, que é qualquer adulto da família (diário do dependente); dependente com conta vinculada (o próprio diário); assistente.

## Requisitos

| ID | Título | Origem | Status |
|---|---|---|---|
| RF-ALI-DIARIO-001 | Ver o diário do dia | referência Lifesum (diário); (decidido em 2026-12-12, ALI-P-21) | aprovado |
| RF-ALI-DIARIO-002 | Navegar entre dias (passado e planejado no futuro) | referência Lifesum (seletor de data); (decidido em 2026-12-12, revisão r01 do 02), ALI-P-31 | aprovado |
| RF-ALI-DIARIO-003 | Registrar um alimento numa refeição | referência Lifesum ("Track"); (decidido em 2026-12-12, ALI-P-21) | aprovado |
| RF-ALI-DIARIO-004 | Registrar pelo leitor de código de barras | referência Lifesum (leitor); `RF-ALI-ALIMENTO-002` | aprovado |
| RF-ALI-DIARIO-005 | Registrar uma receita da família | referência Lifesum (refeição salva) | aprovado |
| RF-ALI-DIARIO-006 | Registrar a refeição planejada no cardápio ("Comi o planejado") | derivado do cardápio único da família | aprovado |
| RF-ALI-DIARIO-007 | Registrar calorias rápidas | derivado | aprovado |
| RF-ALI-DIARIO-008 | Editar e remover um registro | referência Lifesum | aprovado |
| RF-ALI-DIARIO-009 | Favoritos e recentes | referência Lifesum (coração no alimento) | aprovado |
| RF-ALI-DIARIO-010 | Copiar uma refeição de outro dia | derivado | aprovado |
| RF-ALI-DIARIO-011 | Diário de outro membro (adulto e dependente) | contexto familiar; (decidido em 2026-12-12, ALI-P-22) | aprovado |
| RF-ALI-DIARIO-012 | Nutrientes do dia | referência Lifesum (informação nutricional); (decidido em 2026-12-12, ALI-P-27) | aprovado |
| RF-ALI-DIARIO-013 | Faixa recomendada de calorias por refeição | referência Lifesum ("Recommended … kcal"); (decidido em 2026-12-12, ALI-P-29) | aprovado |
| RF-ALI-DIARIO-014 | Resumo do dia: consumido, restante e por macro | referência Lifesum (topo do diário); (decidido em 2026-12-12, ALI-P-34) | aprovado |
| RF-ALI-DIARIO-015 | Adicionar pelo botão principal, escolhendo a refeição | referência Lifesum (botão "+") | aprovado |
| RF-ALI-DIARIO-016 | Detalhe da refeição registrada | referência Lifesum (detalhe da refeição) | aprovado |
| RF-ALI-DIARIO-017 | Adicionar vários alimentos de uma vez | referência Lifesum (itens escolhidos) | aprovado |
| RF-ALI-DIARIO-018 | Ver no diário os ingredientes de cada prato | pedido do responsável em 2026-12-27 | aprovado |
| RF-ALI-DIARIO-019 | Ajustar os ingredientes ao registrar | pedido do responsável em 2026-12-27 | aprovado |
| RF-ALI-DIARIO-020 | Alterar os valores de um registro de calorias rápidas | pedido do responsável em 2026-12-31 | aprovado |
| RF-ALI-DIARIO-021 | Registrar mesmo saindo da tela | `DIV-2723`; escolha do responsável em 2026-12-31 | aprovado |

## Backlog

| ID | Item | Origem |
|---|---|---|
| BL-ALI-DIARIO-01 | **Acompanhamento de suplementação:** registrar e acompanhar suplementos por membro (creatina, fibra solúvel, ômega 3, vitamina D, multivitamínico e outros), com dose e horário. Fora do escopo atual. | pedido do responsável em 2026-12-12 |

## Documentos

- [Histórias de usuário](historias-de-usuario/README.md)
- [Regras de negócio](regras-de-negocio/README.md)
- [Fluxos](fluxos/README.md)
- [Uso via assistente](uso-via-assistente/README.md)

## Relações

- Refeições e janelas de horário: `RN-INI-RESUMO-003` (casa da definição, aprovada no `07-inicio`).
- Metas: [`macros-por-membro`](../macros-por-membro/README.md) (`RN-ALI-MACRO-001`, `-011`).
- Itens registráveis: [`catalogo-de-alimentos`](../catalogo-de-alimentos/README.md), [`catalogo-de-receitas`](../catalogo-de-receitas/README.md), [`cardapio-semanal`](../cardapio-semanal/README.md) (porção do membro, `RN-ALI-CARDAPIO-004`).
- Avisos de restrição: [`preferencias-e-restricoes`](../preferencias-e-restricoes/README.md).
- Artefatos: `_artefatos/catalogo-de-objetivos-nutricionais` (distribuição das calorias por refeição), `_artefatos/catalogo-de-nutrientes`.
- Registro por conversa: `01-requisitos-funcionais/04-assistente-ia/capacidades/registro-alimentar` (`RF-IA-REGISTRO-001`).
- Telas: ainda não desenhadas no design system (próximo passo, `05-design/telas/1-rascunho/alimentacao/`).
