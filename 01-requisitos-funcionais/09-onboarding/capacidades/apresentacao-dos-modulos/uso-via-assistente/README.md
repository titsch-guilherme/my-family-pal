---
id: UA-ONB-MODULOS
status: proposto
deriva_de: [01-requisitos-funcionais/09-onboarding/capacidades/apresentacao-dos-modulos, 01-requisitos-funcionais/04-assistente-ia]
afeta: [api-agente]
atualizado: 2026-12-24
---

# uso-via-assistente

## Ferramentas

**Nenhuma nova.** A apresentação é só exibição, num aparelho, e não muda dado da família. O assistente não abre nem marca como vista a apresentação de outro aparelho.

## Exemplos de pedidos

| Pedido do usuário | Comportamento esperado |
|---|---|
| "O que esse app faz?" | O assistente explica os módulos disponíveis para a pessoa, com o que ela pode pedir em cada um, e diz que a apresentação está em Família, Sobre o app, "Conhecer o app" |
| "Mostra a apresentação de novo" | Diz onde ela fica. Não a abre |

## O que não é feito pelo assistente

- Abrir, pular ou marcar a apresentação como vista: é uma ação da tela, sem efeito nos dados.

## Critérios de aceite

```gherkin
Cenário: Perguntar o que o app faz
  Dado que Tarefas e calendário não está disponível para a pessoa
  Quando ela pergunta ao assistente "o que esse app faz?"
  Então ele descreve só os módulos disponíveis
  E não promete o que ainda não foi liberado
```
