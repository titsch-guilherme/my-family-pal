---
id: UA-APP-NAV
status: rascunho
deriva_de: [01-requisitos-funcionais/00-compartilhado/capacidades/navegacao-principal, 01-requisitos-funcionais/04-assistente-ia]
afeta: [api-agente, app-android, app-ios, web-app]
atualizado: 2026-12-10
---

# uso-via-assistente

## Ferramentas

**Nenhuma.** A navegação principal é um comportamento da interface no aparelho do membro: não lê nem altera dados da família e não passa por contrato CQRS. Não há o que registrar no [catálogo de ferramentas](../../../../04-assistente-ia/capacidades/catalogo-de-ferramentas/README.md).

## Como o assistente se relaciona com a navegação

- **Assistente é um destino.** O membro chega à conversa pelo destino Assistente ou pelo atalho do Início (`Composer --entry`), e a conversa guarda o rascunho ao trocar de destino (`RN-APP-NAV-004`).
- **Atalho do cartão de resultado.** Quando o assistente cria ou altera algo, o cartão traz um atalho para a tela correspondente (`RF-IA-CONVERSA-005`, `RN-IA-CONVERSA-006`). O atalho abre a tela **dentro do destino dono** (ex.: um treino abre em Saúde, na seção Treinos) e a navegação marca esse destino como atual; "Voltar" leva à tela anterior desse destino, e o Assistente continua onde estava.
- **Ações só pela interface.** Quando o assistente responde que algo só pode ser feito na tela (ex.: exclusão em massa), o atalho oferecido segue a mesma regra.

## O que não é feito pelo assistente

- Trocar o destino ou a seção do app do membro: é um gesto da interface, sem dado envolvido, e o assistente não controla a tela do aparelho.
- Mudar a ordem da navegação ou os atalhos do Início: é uma preferência de exibição, feita em "Personalizar navegação" (`RN-APP-NAV-013`), onde o membro vê o resultado na hora.

## Critérios de aceite

```gherkin
Cenário: Atalho abre a tela no destino dono
  Dado que o assistente criou o treino "Pernas" para o membro
  Quando o membro toca em "Revisar" no cartão de resultado
  Então o app abre o treino "Pernas" em Saúde, na seção Treinos
  E a navegação marca Saúde como destino atual

Cenário: A conversa continua onde estava
  Dado que o membro abriu um atalho do cartão de resultado
  Quando ele toca em Assistente na navegação
  Então ele volta à mesma conversa, na mesma posição
```
