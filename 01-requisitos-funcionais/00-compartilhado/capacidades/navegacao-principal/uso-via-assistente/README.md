---
id: UA-APP-NAV
status: rascunho
deriva_de: [01-requisitos-funcionais/00-compartilhado/capacidades/navegacao-principal, 01-requisitos-funcionais/04-assistente-ia]
afeta: [api-agente, app-android, app-ios, web-app]
atualizado: 2026-12-23
---

# uso-via-assistente

## Ferramentas

| Ferramenta | Tipo | O que faz aqui | Quem pode usar | Confirmação | Requisitos |
|---|---|---|---|---|---|
| `get_my_preferences` | query | Lê a ordem da navegação de quem conversa (`QRY-GetMyPreferences`, campo `navigationOrder`) | qualquer membro, inclusive dependente com conta vinculada, só a própria | nenhuma | RF-APP-NAV-010 |
| `update_my_preferences` | command | Muda a ordem da navegação de quem conversa ou volta à ordem padrão (`CMD-UpdateMyPreferences`, campo `navigationOrder`) | qualquer membro, inclusive dependente com conta vinculada, só a própria | nenhuma: a mudança se desfaz do mesmo jeito, e a resposta diz como ficou a ordem | RF-APP-NAV-010 |

As duas já existem no [catálogo de ferramentas](../../../../04-assistente-ia/capacidades/catalogo-de-ferramentas/README.md) e valem para a ordem da navegação pelo ADR-0082 §4, que substitui o §5 do ADR-0070. O resto da navegação principal (destinos, seções, voltar) é comportamento da interface no aparelho e não tem ferramenta.

## Como o assistente se relaciona com a navegação

- **Assistente é um destino.** O membro chega à conversa pelo destino Assistente ou pelo atalho do Início (`Composer --entry`), e a conversa guarda o rascunho ao trocar de destino (`RN-APP-NAV-004`).
- **Atalho do cartão de resultado.** Quando o assistente cria ou altera algo, o cartão traz um atalho para a tela correspondente (`RF-IA-CONVERSA-005`, `RN-IA-CONVERSA-006`). O atalho abre a tela **dentro do destino dono** (ex.: um treino abre em Saúde, na seção Treinos) e a navegação marca esse destino como atual; "Voltar" leva à tela anterior desse destino, e o Assistente continua onde estava.
- **Ações só pela interface.** Quando o assistente responde que algo só pode ser feito na tela (ex.: exclusão em massa), o atalho oferecido segue a mesma regra.

## O que não é feito pelo assistente

- Trocar o destino ou a seção do app do membro: é um gesto da interface, sem dado envolvido, e o assistente não controla a tela do aparelho.
- Mudar a ordem da navegação de outro membro: a ordem é de cada um (`RN-APP-NAV-013`), e nem o responsável muda a do dependente.
- Tirar o Início da primeira posição (`RN-APP-NAV-013`).

Os atalhos do Início ficam no "uso via assistente" de [`07-inicio`](../../../../07-inicio/capacidades/atalhos/uso-via-assistente/README.md).

## Permissões e limites

- As regras da tela "Personalizar navegação" valem também aqui: o Início fica fixo em primeiro, e só entram na ordem os destinos que o membro vê no app.
- A resposta mostra a ordem nova e oferece o atalho para "Personalizar navegação".
- A ordem nova aparece em todos os aparelhos do membro (`RF-APP-NAV-010`).

## Exemplos de pedidos

| Pedido do usuário | Comportamento esperado |
|---|---|
| "Põe Saúde logo depois do Início" | `update_my_preferences` com a ordem inteira, com Saúde em segundo; responde "A navegação ficou assim: Início, Saúde, Alimentação, Assistente e Família" e oferece o atalho. |
| "Volta a navegação para o padrão" | `update_my_preferences` com `navigationOrder` nulo; responde com a ordem padrão (`RN-APP-NAV-001`). |
| "Põe Família em primeiro" | Explica que o Início fica sempre em primeiro e oferece pôr Família em segundo. |
| "Muda a ordem da Lia" | Recusa: cada pessoa escolhe a própria ordem. |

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

Cenário: Mudar a ordem da navegação pela conversa
  Dado que a navegação do Guilherme está na ordem padrão
  Quando ele pede ao assistente "põe Saúde logo depois do Início"
  Então o assistente grava a ordem sem pedir confirmação e responde com a ordem nova
  E a navegação mostra Início, Saúde, Alimentação, Assistente e Família

Cenário: O Início não sai da primeira posição
  Quando o Guilherme pede ao assistente "põe Família em primeiro"
  Então nada é gravado
  E o assistente explica que o Início fica sempre em primeiro e oferece pôr Família em segundo
```
