---
id: UA-IA-REGISTRO
status: rascunho
deriva_de: [01-requisitos-funcionais/04-assistente-ia/capacidades/registro-alimentar]
afeta: [api-agente]
atualizado: 2026-12-12
---

# uso-via-assistente — registro-alimentar

Esta capacidade é do próprio assistente e não cria ferramenta nova: usa `search_foods`, `search_recipes`, `log_food`, `log_planned_meal` e `get_food_diary`, registradas no [catálogo](../catalogo-de-ferramentas/README.md) (seção 02 Alimentação), com as permissões do usuário do chat (`RN-IA-LIMITES-001`).

## Critérios de aceite

```gherkin
Cenário: Nada registrado sem o toque
  Quando a pessoa descreve uma refeição e fecha o chat sem tocar em "Registrar"
  Então nenhum registro é criado no diário

Cenário: Dependente com conta
  Dado que o usuário do chat é "Lia", dependente com conta vinculada
  Quando pede "registra o que o Guilherme comeu"
  Então o assistente explica que ela só registra no próprio diário
```
