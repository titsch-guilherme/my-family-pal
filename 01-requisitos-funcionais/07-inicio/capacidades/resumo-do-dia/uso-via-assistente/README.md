---
id: UA-INI-RESUMO
status: rascunho
deriva_de: [01-requisitos-funcionais/07-inicio/capacidades/resumo-do-dia, 01-requisitos-funcionais/04-assistente-ia]
afeta: [api-agente]
atualizado: 2026-12-10
---

# uso-via-assistente

## Ferramentas

**Nenhuma nova.** O resumo do dia é uma composição de consultas que já são ferramentas dos módulos donos: `get_weekly_menu` (cardápio da semana ou do dia, módulo 02) e `get_workout_schedule` (plano e próximo treino, módulo 03). O assistente responde as mesmas perguntas com essas ferramentas, com as permissões de quem está no chat.

## Exemplos de pedidos

| Pedido do usuário | Comportamento esperado |
|---|---|
| "O que tenho hoje?" | Chama `get_weekly_menu` (hoje) e `get_workout_schedule` (próprio membro); responde com a próxima refeição e o próximo treino, como o Início |
| "O que tem para o jantar?" | `RF-ALI-CARDAPIO-011` |
| "Tem alguma coisa pendente para mim?" | Informa os mesmos avisos que pedem ação do Início (cardápio em Rascunho, convite que falhou para administrador), com atalho para a tela |

## Permissões e limites

- O assistente não mostra treino, objetivo ou medida de outro membro num "resumo do dia" pedido por quem está no chat, igual ao Início (`RN-INI-RESUMO-004`). Pedidos explícitos sobre outro membro seguem as regras do módulo 03.

## O que não é feito pelo assistente

- Mudar o que o Início mostra: a tela não é personalizável nesta fase.

## Critérios de aceite

```gherkin
Cenário: Resumo do dia pela conversa
  Dado que o jantar de hoje é "Frango ao curry com arroz integral" e o próximo treino do Guilherme é amanhã às 18:00
  Quando o Guilherme pergunta ao assistente "o que tenho hoje?"
  Então o assistente responde com o jantar e o próximo treino
  E oferece atalhos para o cardápio e para o treino
```
