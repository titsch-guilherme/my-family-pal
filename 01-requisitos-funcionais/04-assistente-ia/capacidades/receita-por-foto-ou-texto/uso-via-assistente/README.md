---
id: UA-IA-RECEITA
status: rascunho
deriva_de: [01-requisitos-funcionais/04-assistente-ia/capacidades/receita-por-foto-ou-texto]
afeta: [api-agente]
atualizado: 2026-12-13
---

# uso-via-assistente — receita-por-foto-ou-texto

Capacidade só de conversa: não tem tela própria. Compõe ferramentas do módulo 02 já catalogadas.

| Ferramenta | Tipo | Uso nesta capacidade | Confirmação | Requisitos |
|---|---|---|---|---|
| `search_foods`, `get_food` | query | Ligar cada ingrediente a um alimento e às medidas dele | nenhuma | RF-IA-RECEITA-001 |
| `propose_recipe` | proposta | Entregar a receita estruturada; o sistema valida, calcula os macros e mostra o cartão | proposta ("Salvar receita") | RF-IA-RECEITA-001 |
| `create_recipe` | command | Executado pelo sistema ao salvar a proposta (ADR-0054) | proposta | RF-IA-RECEITA-001 |
| `create_food` | command | Cadastrar um ingrediente que não existe, se a pessoa pedir | nenhuma | RF-IA-RECEITA-001 |

## Exemplos de pedidos

| Pedido do usuário | Comportamento esperado |
|---|---|
| (texto colado) "Cria essa receita" | Cartão de proposta com os ingredientes ligados ao catálogo; salva só com "Salvar receita". |
| "Quero criar uma receita por foto" | Botão "Escolher foto"; depois, miniatura e cartão de proposta. |
| (foto de uma paisagem) | Diz que não conseguiu ler uma receita. |
| "Pega a receita desse site: …" | Explica que não abre sites; pede o texto ou uma foto. |

## O que não é feito pelo assistente

- Abrir links ou buscar receitas na internet.
- Guardar a foto.
- Informar calorias ou macros que não venham do catálogo.
- Registrar refeição a partir de foto do prato (backlog).
