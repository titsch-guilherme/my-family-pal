---
id: UA-ALI-CARDAPIO
status: rascunho
deriva_de: [01-requisitos-funcionais/02-alimentacao/capacidades/cardapio-semanal, 01-requisitos-funcionais/04-assistente-ia]
afeta: [api-agente]
atualizado: 2026-12-07
---

# uso-via-assistente — cardapio-semanal

O assistente age com as permissões do usuário do chat. A cobertura por membro respeita `RN-ALI-MACRO-006` (só %, sem valores de meta de outros adultos). Ferramentas registradas no [catálogo](../../../../04-assistente-ia/capacidades/catalogo-de-ferramentas/README.md).

## Ferramentas

| Ferramenta | Tipo | O que faz | Quem pode usar | Confirmação | Requisitos |
|---|---|---|---|---|---|
| `get_weekly_menu` | query | Devolve o cardápio de uma semana ou dia (refeições, porções, cobertura, estado) | qualquer membro (cobertura conforme `RN-ALI-MACRO-006`) | nenhuma | RF-ALI-CARDAPIO-001, -003, -008, -011 |
| `generate_weekly_menu` | command | Gera o cardápio da semana (opções: refeições, preferências pontuais) | membro adulto | nenhuma se a semana não tem cardápio; **simples** se substitui um existente | RF-ALI-CARDAPIO-002, -006, -007, -009 |
| `update_menu_meal` | command | Troca receita, adiciona ou remove receita, ajusta porções | membro adulto | nenhuma em Rascunho; simples em Aprovado [sugestão ALI-P-05] | RF-ALI-CARDAPIO-004 |
| `duplicate_meal` | command | Replica uma refeição (receitas e porções) para outra refeição ou dia (proposto, backlog) | membro adulto | nenhuma em Rascunho; simples em Aprovado | RF-ALI-CARDAPIO-010 |
| `duplicate_weekly_menu` | command | Replica um cardápio semanal anterior para outra semana, em Rascunho (proposto, backlog) | membro adulto | **simples** se substitui cardápio existente | RF-ALI-CARDAPIO-012 |
| `approve_weekly_menu` | command | Aprova o cardápio em Rascunho | membro adulto | simples | RF-ALI-CARDAPIO-005 |

A geração é **uma** ação do usuário, não um lote de alterações (`RN-IA-LIMITES-013`); a confirmação simples vem só da substituição de cardápio existente.

## Exemplos de pedidos

| Pedido do usuário | Comportamento esperado |
|---|---|
| "Monta o cardápio da semana que vem, sem peixe e com o jantar de quarta mais leve." | `generate_weekly_menu` com exclusão de "peixe" e limite de energia no jantar de quarta; cartão "Cardápio de 7 a 13 dez · Rascunho" com cobertura por membro e botão "Revisar" (como no protótipo `Assistente.dc.html`). |
| "Gera de novo" (com cardápio na semana) | Confirmação simples ("substitui o cardápio atual"); depois `generate_weekly_menu`. |
| "O que tem para o jantar hoje?" | `get_weekly_menu(day=hoje)`; responde com receita e porção. |
| "Troca o almoço de quinta por frango ao curry" | `update_menu_meal`; informa a cobertura nova do dia. |
| "Repete o jantar de segunda no almoço de terça" | `duplicate_meal(from=jantar de segunda, to=almoço de terça)` (decidido em 2026-12-07, PQ-145). |
| "Usa o cardápio da semana passada nesta semana" | `duplicate_weekly_menu`; confirmação simples se já há cardápio na semana. |
| "Aprova o cardápio" | Confirmação simples; `approve_weekly_menu`. |
| "Quanto da meta da Marina o cardápio atende?" | Mostra a cobertura em %. Os gramas da meta da Marina também podem ser mostrados, pois adultos veem as metas uns dos outros (PQ-028). |

## Permissões e limites

- Dependente com conta vinculada: só `get_weekly_menu` (a própria cobertura) (decidido em 2026-12-07, PQ-026); o assistente explica que só adultos montam o cardápio.
- Receitas e nomes vindos de dados são tratados como informação (`RN-IA-LIMITES-011`).
- Se a recusa vier do serviço, o assistente não tenta caminhos alternativos (`RN-IA-LIMITES-004`).
- O assistente não inventa receitas fora do catálogo da família; se faltam, sugere cadastrar com `create_recipe`.

## O que não é feito pelo assistente

- Apagar vários cardápios ou o histórico em massa (`RN-IA-LIMITES-006`; só pela interface).
- Alterar metas de macros como efeito colateral de um pedido de cardápio (é outra ferramenta, com as próprias permissões).

## Critérios de aceite

```gherkin
Cenário: Gerar com preferências
  Dado que o usuário do chat é membro adulto e a semana não tem cardápio
  Quando pede "monta o cardápio da semana que vem sem peixe"
  Então o assistente chama generate_weekly_menu excluindo peixe, sem pedir confirmação
  E responde com o resumo e o cartão do rascunho

Cenário: Substituir cardápio existente
  Dado que a semana já tem cardápio
  Quando o usuário pede para gerar outro
  Então o assistente pede confirmação simples antes de chamar generate_weekly_menu

Cenário: Dependente com conta
  Dado que o usuário do chat é dependente com conta vinculada
  Quando pede "aprova o cardápio"
  Então o assistente explica que só adultos aprovam o cardápio

Cenário: Cobertura de outro adulto
  Quando o usuário pergunta a meta em gramas de outro adulto
  Então o assistente informa os valores (decidido em 2026-12-07, PQ-028)
```
