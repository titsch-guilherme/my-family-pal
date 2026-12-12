---
id: UA-ALI-RESTRICAO
status: rascunho
deriva_de: [01-requisitos-funcionais/02-alimentacao/capacidades/preferencias-e-restricoes, 01-requisitos-funcionais/04-assistente-ia]
afeta: [api-agente]
atualizado: 2026-12-12
---

# uso-via-assistente — preferencias-e-restricoes

O assistente age com as permissões do usuário do chat (`RN-IA-LIMITES-001`). Alergia e intolerância são **dado de saúde**. Ferramentas registradas no [catálogo](../../../../04-assistente-ia/capacidades/catalogo-de-ferramentas/README.md).

## Ferramentas

| Ferramenta | Tipo | O que faz | Quem pode usar | Confirmação | Requisitos |
|---|---|---|---|---|---|
| `get_dietary_restrictions` | query | Dieta e alergias de um membro, ou de todos os membros que o usuário pode ver | PRÓPRIO, MEM (outro adulto), RESP, DEPENDENTE* (as próprias) | nenhuma | RF-ALI-RESTRICAO-001 a -003 |
| `set_dietary_restrictions` | command | Define a dieta e liga ou desliga alergias de um membro | PRÓPRIO, MEM (outro adulto), RESP, DEPENDENTE* (as próprias) | simples (mostra o antes e o depois) | RF-ALI-RESTRICAO-001 a -003 |
| `set_food_allergens` | command | Marca alérgenos e dietas de um alimento da família | MEM | nenhuma | RF-ALI-RESTRICAO-006 |

## Exemplos de pedidos

| Pedido do usuário | Comportamento esperado |
|---|---|
| "A Lia é alérgica a amendoim" | Se o usuário é responsável pela Lia: `set_dietary_restrictions` com confirmação simples; oferece gerar de novo o cardápio em rascunho. |
| "Alguém aqui tem alergia?" | `get_dietary_restrictions` de todos os membros visíveis. |
| "Esse strogonoff tem lactose?" | `get_recipe`; responde pelos alérgenos herdados e diz se algum ingrediente não tem dado. |

## Permissões e limites

- O assistente nunca afirma que um alimento é seguro para uma alergia: diz o que está informado e se falta dado.
- Não infere alérgenos pelo nome do alimento sem dizer que é uma suposição e pedir confirmação antes de salvar.

## Critérios de aceite

```gherkin
Cenário: Alergia de dependente pelo chat
  Dado que "Guilherme" é responsável por "Lia"
  Quando pede "a Lia é alérgica a amendoim"
  Então o assistente mostra "Alergia a amendoim" como mudança nas restrições da Lia com "Confirmar" e "Cancelar"
  E só chama set_dietary_restrictions após o toque em "Confirmar"

Cenário: Membro que não é responsável
  Dado que "Carlos" é membro adulto sem papel de administrador
  Quando pede "marca que a Lia é alérgica a ovo"
  Então o assistente explica que só os responsáveis pela Lia alteram as restrições dela
```
