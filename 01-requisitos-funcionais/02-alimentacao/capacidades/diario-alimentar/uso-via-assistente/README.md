---
id: UA-ALI-DIARIO
status: rascunho
deriva_de: [01-requisitos-funcionais/02-alimentacao/capacidades/diario-alimentar, 01-requisitos-funcionais/04-assistente-ia]
afeta: [api-agente]
atualizado: 2026-12-12
---

# uso-via-assistente — diario-alimentar

O assistente age com as permissões do usuário do chat (`RN-IA-LIMITES-001`). O diário é **dado de saúde** (e de dependente). Ferramentas registradas no [catálogo](../../../../04-assistente-ia/capacidades/catalogo-de-ferramentas/README.md). O registro a partir de uma descrição livre ("comi dois ovos e um pão") é requisito do assistente: `RF-IA-REGISTRO-001`.

## Ferramentas

| Ferramenta | Tipo | O que faz | Quem pode usar | Confirmação | Requisitos |
|---|---|---|---|---|---|
| `get_food_diary` | query | Diário de um membro num dia: registros por refeição, totais, restante, faixas e nutrientes | PRÓPRIO, MEM (outro adulto), RESP (dependente), DEPENDENTE* (o próprio) | nenhuma | RF-ALI-DIARIO-001, -002, -011, -012, -013, -014, -016 |
| `log_food` | command | Registra um ou vários itens (até 20: alimento, receita ou calorias rápidas) numa refeição | os mesmos, sobre diários que pode editar | nenhuma (o cartão mostra o que foi registrado e oferece "Desfazer") | RF-ALI-DIARIO-003, -005, -007, -017 |
| `log_planned_meal` | command | "Comi o planejado" numa refeição do dia | os mesmos | nenhuma | RF-ALI-DIARIO-006 |
| `update_diary_entry` | command | Muda quantidade, medida ou refeição de um registro | os mesmos | nenhuma | RF-ALI-DIARIO-008 |
| `delete_diary_entry` | command | Remove um registro | os mesmos | simples | RF-ALI-DIARIO-008 |
| `copy_diary_meal` | command | Copia uma refeição de outro dia | os mesmos | nenhuma | RF-ALI-DIARIO-010 |
| `set_favorite_item` | command | Marca ou desmarca alimento ou receita como favorito do membro | PRÓPRIO, RESP | nenhuma | RF-ALI-DIARIO-009 |

## Exemplos de pedidos

| Pedido do usuário | Comportamento esperado |
|---|---|
| "Quanto falta pra minha meta hoje?" | `get_food_diary`; responde com o restante em kcal e por macro. |
| "Comi o jantar do cardápio" | `log_planned_meal` no jantar de hoje; cartão com a receita, a porção e "Desfazer". |
| "Registra 2 fatias de pão italiano no café da Lia" | Se o usuário é responsável pela Lia: `search_foods` e `log_food` no diário dela. Senão, explica que só os responsáveis registram para a Lia. |
| "Copia meu café de ontem pra hoje" | `copy_diary_meal`. |
| "Apaga o pão do café" | `delete_diary_entry` com confirmação simples. |
| "O que eu comi na terça?" | `get_food_diary` da terça passada; lista por refeição. |

## Permissões e limites

- Dependente com conta vinculada usa as ferramentas só sobre o próprio diário.
- O assistente nunca registra em dia futuro (`RN-ALI-DIARIO-005`) e não inventa valores nutricionais: quando não acha o alimento, oferece calorias rápidas com o valor que o usuário disser, ou cadastrar o alimento (adulto).
- Avisos de restrição (`RN-ALI-DIARIO-012`) aparecem no cartão do registro.

## O que não é feito pelo assistente

- Ler código de barras pela câmera: usa o botão "Abrir leitor" (`RN-IA-CONVERSA-011`).
- Apagar dias inteiros ou vários dias de diário (exclusão em massa só pela interface, `RN-IA-LIMITES-006`).

## Critérios de aceite

```gherkin
Cenário: Registro do planejado pelo chat
  Dado que o cardápio de hoje tem jantar
  Quando "Guilherme" pede "comi o jantar do cardápio"
  Então o assistente chama log_planned_meal com a porção dele no cardápio
  E mostra o cartão do registro com "Desfazer"

Cenário: Dependente pede o diário de outro membro
  Dado que o usuário do chat é "Theo", dependente com conta vinculada
  Quando pede "o que a Marina comeu hoje?"
  Então o assistente explica que ele só vê o próprio diário

Cenário: Remoção pede confirmação
  Quando o usuário pede "apaga o pão do café"
  Então o assistente mostra o registro com "Confirmar" e "Cancelar"
  E só chama delete_diary_entry após o toque em "Confirmar"
```
