---
id: UA-ALI-COMPRAS
status: proposto
deriva_de: [01-requisitos-funcionais/02-alimentacao/capacidades/lista-de-compras, 01-requisitos-funcionais/04-assistente-ia]
afeta: [api-agente]
atualizado: 2026-12-24
---

# uso-via-assistente — lista-de-compras

Tudo o que a tela faz também pode ser pedido ao assistente, com as permissões de quem está no chat (`RN-ALI-COMPRAS-013`). As ferramentas entram no catálogo do módulo 04 junto com os contratos do serviço, depois da aprovação desta capacidade; os nomes abaixo são propostos.

| Ferramenta | Tipo | O que faz | Confirmação | Requisitos |
|---|---|---|---|---|
| `get_shopping_list` | Q | Lê o que falta comprar e, se pedido, os comprados | nenhuma | RF-ALI-COMPRAS-001 |
| `add_shopping_items` | C | Adiciona um ou vários itens escritos | nenhuma | RF-ALI-COMPRAS-004 |
| `update_shopping_item` | C | Edita o texto ou muda o lugar de um item | nenhuma | RF-ALI-COMPRAS-004, -006 |
| `set_shopping_items_checked` | C | Marca ou desmarca um ou vários itens | nenhuma | RF-ALI-COMPRAS-005 |
| `remove_shopping_item` | C | Remove um item | simples | RF-ALI-COMPRAS-004 |
| `clear_checked_shopping_items` | C | Limpa os comprados | simples | RF-ALI-COMPRAS-007 |

`RF-ALI-COMPRAS-002` e `-003` não têm ferramenta: acontecem sozinhos quando o cardápio é aprovado ou muda, também quando isso é feito pelo assistente (`approve_weekly_menu`, `update_menu_meal`).

**Exemplos de pedido:** "O que falta comprar?"; "Põe leite e papel-toalha na lista"; "Já comprei o frango"; "Tira o azeite, tenho em casa".
