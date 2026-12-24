---
id: UA-ONB-REGISTRO
status: proposto
deriva_de: [01-requisitos-funcionais/09-onboarding/capacidades/registro-no-aparelho, 01-requisitos-funcionais/04-assistente-ia]
afeta: [api-agente]
atualizado: 2026-12-24
---

# uso-via-assistente

## Ferramentas

**Nenhuma.** O registro fica no aparelho, e o assistente não o lê nem o altera.

## Exemplos de pedidos

| Pedido do usuário | Comportamento esperado |
|---|---|
| "Eu já vi a apresentação?" | Explica que isso fica guardado só no aparelho e indica "Conhecer o app" para ver de novo |

## O que não é feito pelo assistente

- Ler, apagar ou mudar o registro: ele não sai do aparelho (`DEC-1371`).

## Critérios de aceite

```gherkin
Cenário: Pedir para esquecer o que foi visto
  Quando a pessoa pede ao assistente "me mostra tudo como se fosse a primeira vez"
  Então ele diz que não muda o que o aparelho guardou
  E indica "Conhecer o app", na tela Sobre o app
```
