---
id: UA-ALI-ALIMENTO
status: rascunho
deriva_de: [01-requisitos-funcionais/02-alimentacao/capacidades/catalogo-de-alimentos, 01-requisitos-funcionais/04-assistente-ia]
afeta: [api-agente]
atualizado: 2026-12-12
---

# uso-via-assistente — catalogo-de-alimentos

O assistente age com as permissões do usuário do chat (`RN-IA-LIMITES-001`); o catálogo de alimentos não tem dado sensível. Ferramentas registradas no [catálogo](../../../../04-assistente-ia/capacidades/catalogo-de-ferramentas/README.md).

## Ferramentas

| Ferramenta | Tipo | O que faz | Quem pode usar | Confirmação | Requisitos |
|---|---|---|---|---|---|
| `search_foods` | query | Busca alimentos por nome nos catálogos base e da família | qualquer membro (dependente com conta: só consulta) | nenhuma | RF-ALI-ALIMENTO-001, -003 |
| `get_food` | query | Detalhes de um alimento (valores por 100 g, porção, origem) | qualquer membro | nenhuma | RF-ALI-ALIMENTO-003 |
| `lookup_food_by_barcode` | query | Procura um alimento por código de barras digitado ou ditado | membro adulto | nenhuma | RF-ALI-ALIMENTO-002, -008 |
| `add_food_to_family_catalog` | command | Adiciona item do catálogo base ao catálogo da família | membro adulto | nenhuma | RF-ALI-ALIMENTO-004 |
| `create_food` | command | Cadastra alimento próprio, com valores por 100 g ou por porção do rótulo, categoria, nutrientes opcionais e alérgenos | membro adulto | nenhuma | RF-ALI-ALIMENTO-005, -008 |
| `update_food` | command | Edita alimento próprio | membro adulto | nenhuma | RF-ALI-ALIMENTO-006 |
| `add_food_measure` | command | Adiciona uma medida nomeada a um alimento da família (ex.: fatia = 40 g) | membro adulto | nenhuma | RF-ALI-ALIMENTO-010 |
| `delete_food` | command | Exclui alimento próprio sem uso | membro adulto | simples | RF-ALI-ALIMENTO-007 |

## Exemplos de pedidos

| Pedido do usuário | Comportamento esperado |
|---|---|
| "Quantas calorias tem o iogurte natural?" | `search_foods` e `get_food`; responde com valores por 100 g e a origem. Ambiguidade: pergunta qual item. |
| "Escaneia um alimento" | Não há câmera no chat: responde com o botão de ação **"Abrir leitor"** que abre o leitor do app [sugestão IA-P-08]; o resultado vem pela tela de `FL-ALI-ALIMENTO-01`. |
| "O código do iogurte é 7891234567895" | `lookup_food_by_barcode`; mostra o cartão; oferece `add_food_to_family_catalog`. |
| "Cadastra pão de forma integral: 9 g de proteína, 45 de carbo, 4 de gordura, porção de 50 g" | `create_food`; mostra o cartão do alimento criado. Falta dado: pergunta em vez de assumir. |
| "Apaga o pão de forma" | `delete_food` com confirmação simples; se estiver em receitas, explica quais. |

## Permissões e limites

- Dependente com conta vinculada: só `search_foods` e `get_food` (decidido em 2026-12-07, PQ-026). A busca por código de barras é de membro adulto (`RF-ALI-ALIMENTO-002`), como na tabela acima.
- Itens do catálogo base não podem ser alterados pelo assistente (nem pela interface).
- Valores informados pelo usuário são usados como ditos; o assistente não "completa" macros por estimativa sem avisar que é estimativa e pedir confirmação antes de salvar.

## O que não é feito pelo assistente

- Ler o código de barras pela câmera (depende do dispositivo; usa o botão "Abrir leitor").
- Editar o catálogo base (restrito a operadores no backoffice, que não usam o assistente: `IA-P-12`).

## Critérios de aceite

```gherkin
Cenário: Consulta por código
  Dado que o usuário do chat é membro adulto
  Quando pede "procura o código 7891234567895"
  Então o assistente chama lookup_food_by_barcode e mostra o alimento

Cenário: Exclusão pede confirmação
  Quando o usuário pede "apaga o alimento Pão da esquina"
  Então o assistente mostra o resumo com "Confirmar" e "Cancelar"
  E só chama delete_food após o toque em "Confirmar"

Cenário: Dependente com conta não cadastra
  Dado que o usuário do chat é dependente com conta vinculada
  Quando pede "cadastra um alimento"
  Então o assistente explica que só adultos cadastram alimentos
```
