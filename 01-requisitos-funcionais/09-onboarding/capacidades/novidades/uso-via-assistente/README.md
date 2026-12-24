---
id: UA-ONB-NOVIDADE
status: proposto
deriva_de: [01-requisitos-funcionais/09-onboarding/capacidades/novidades, 01-requisitos-funcionais/04-assistente-ia]
afeta: [api-agente]
atualizado: 2026-12-24
---

# uso-via-assistente

## Ferramentas

**Nenhuma nova.** O que é novidade para um aparelho só o próprio aparelho sabe.

## Exemplos de pedidos

| Pedido do usuário | Comportamento esperado |
|---|---|
| "O que tem de novo?" | O assistente explica as funcionalidades disponíveis que conhece e diz que as novidades aparecem no Início depois de cada atualização. Não afirma o que a pessoa já viu ou deixou de ver |

## O que não é feito pelo assistente

- Dizer o que ainda não foi visto ou marcar como visto: o registro não sai do aparelho (`DEC-1371`).

## Critérios de aceite

```gherkin
Cenário: Perguntar pelas novidades
  Quando a pessoa pergunta ao assistente "o que tem de novo?"
  Então ele responde com o que está disponível para ela
  E não diz quais novidades aquele aparelho já mostrou
```
