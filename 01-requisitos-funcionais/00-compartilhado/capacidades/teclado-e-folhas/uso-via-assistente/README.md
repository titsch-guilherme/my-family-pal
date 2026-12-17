---
id: UA-APP-TELA
status: aprovado
deriva_de: [01-requisitos-funcionais/00-compartilhado/capacidades/teclado-e-folhas, 01-requisitos-funcionais/04-assistente-ia]
afeta: [app-android, app-ios, web-app]
atualizado: 2026-12-16
---

# uso-via-assistente

## Ferramentas

**Nenhuma.** RF-APP-TELA-001 e RF-APP-TELA-002 são comportamento da interface: o assistente não abre teclado nem fecha folha.

## Permissões e limites

- A tela do Assistente segue as mesmas regras: com o teclado aberto, o campo de mensagem e "Enviar" ficam acima dele, e a última mensagem continua visível.

## O que não é feito pelo assistente

- Abrir, fechar ou arrastar folhas do app.

## Critérios de aceite

```gherkin
Cenário: Escrever para o assistente
  Dado que o Guilherme está na conversa com o assistente
  Quando ele toca no campo de mensagem e o teclado abre
  Então o campo e o botão de enviar ficam acima do teclado, e a última mensagem continua visível
```
