---
id: UA-BKO-CATBASE
status: rascunho
deriva_de: [01-requisitos-funcionais/05-backoffice/capacidades/gestao-de-catalogo-base, 01-requisitos-funcionais/04-assistente-ia]
afeta: [api-agente]
atualizado: 2026-12-07
---

# uso-via-assistente — gestao-de-catalogo-base

## Ferramentas

**Nenhuma.** O assistente é do app da família; operadores do backoffice não o usam (`IA-P-12`, `01-requisitos-funcionais/04-assistente-ia`), e o catálogo base não é alterável por usuários de família, nem pela interface nem pelo assistente (`RN-ALI-ALIMENTO-001`).

## O que o assistente faz em relação ao catálogo base

- **Consulta:** as ferramentas `search_foods`, `get_food` e `lookup_food_by_barcode` (de `01-requisitos-funcionais/02-alimentacao/capacidades/catalogo-de-alimentos`) leem o catálogo base como leem o catálogo da família; só itens Ativos aparecem.
- **Produto não encontrado:** o usuário pode pedir ao assistente para cadastrar o produto com `create_food`; esse cadastro é da família e pode gerar uma **sugestão** para a curadoria (`RN-ALI-ALIMENTO-008`, `RN-BKO-CATBASE-007`).

## O que não é feito pelo assistente

- Criar, editar, desativar ou importar itens do catálogo base (função exclusiva de operadores).
- Revelar o que há na fila de sugestões.

## Critérios de aceite

```gherkin
Cenário: Pedido de alterar o catálogo base
  Dado que o usuário do chat é administrador de família
  Quando pede "corrige as calorias do iogurte natural no catálogo base"
  Então o assistente explica que o catálogo base é mantido pela equipe do produto
  E oferece criar um alimento próprio da família ou editar o alimento da família, se existir

Cenário: Backoffice sem assistente
  Então nenhuma ferramenta do assistente é exposta no web-admin-app
```
