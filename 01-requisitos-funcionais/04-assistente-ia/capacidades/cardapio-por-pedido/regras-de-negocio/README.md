---
id: RN-IA-CARDAPIO
status: rascunho
deriva_de: [01-requisitos-funcionais/04-assistente-ia/capacidades/cardapio-por-pedido]
afeta: [api-agente, servico-alimentacao]
atualizado: 2026-12-13
---

# regras-de-negocio — cardapio-por-pedido

## Regras

| ID | Regra | Origem | Requisitos |
|---|---|---|---|
| RN-IA-CARDAPIO-001 | **Tipos de pedido aceitos** (tabela abaixo). O assistente traduz a frase em um ou mais pedidos estruturados e os envia em `options.constraints` de `generate_weekly_menu`. Até 10 pedidos por geração. | (decidido em 2026-12-13, `IA-P-15`) | RF-IA-CARDAPIO-001 |
| RN-IA-CARDAPIO-002 | **Quem gera é o serviço:** o assistente não escolhe receitas nem porções (ADR-0050). Os pedidos valem só para aquela geração; não mudam as restrições permanentes de ninguém. | ADR-0050 | RF-IA-CARDAPIO-001 |
| RN-IA-CARDAPIO-003 | **Pedido impossível:** o cardápio é gerado com o melhor possível e o serviço devolve um aviso por pedido não atendido (`RN-ALI-CARDAPIO-007`). O cartão mostra os avisos. | `RN-ALI-CARDAPIO-007` | RF-IA-CARDAPIO-001 |
| RN-IA-CARDAPIO-004 | **Pedido que não cabe nos tipos aceitos** (por exemplo "mais leve", "mais barato", "comida de inverno"): o assistente diz que não sabe aplicar e oferece os tipos que existem. Nunca afirma ter aplicado um pedido que não enviou. Receita pedida que não existe na família: avisa e pergunta; nunca cria receita. | derivado | RF-IA-CARDAPIO-001 |
| RN-IA-CARDAPIO-005 | **Permissão e confirmação:** as de `generate_weekly_menu` (adulto da família; confirmação simples quando substitui um cardápio existente). As restrições permanentes de quem come continuam sendo aplicadas pelo serviço (`RN-ALI-RESTRICAO-004`), e nenhum pedido as desliga. | `RF-ALI-CARDAPIO-006`; `RF-ALI-RESTRICAO-004` | RF-IA-CARDAPIO-001 |

## Tipos de pedido

| Tipo (`type`) | O que faz | Exemplo de frase | Campos |
|---|---|---|---|
| `exclude_category` | Tira receitas com ingrediente de uma categoria do catálogo de alimentos | "sem peixe" | `categoryId` |
| `exclude_food` | Tira receitas com um alimento específico | "sem coentro" | `foodId` |
| `pin_recipe` | Fixa uma receita num dia e refeição | "sopa de legumes na quarta à noite" | `recipeId`, `weekday`, `meal` |
| `max_prep_minutes` | Limita o tempo de preparo, em todos os dias ou em alguns | "até 30 minutos nos dias de semana" | `minutes`, `weekdays?` |

"Repetir uma receita mais vezes" e "não repetir" ficam fora desta versão: a regra de repetição do módulo 02 (`RN-ALI-CARDAPIO-006`) continua valendo.
