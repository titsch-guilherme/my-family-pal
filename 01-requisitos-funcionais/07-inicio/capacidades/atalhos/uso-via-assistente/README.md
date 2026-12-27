---
id: UA-INI-ATALHO
status: proposto
deriva_de: [01-requisitos-funcionais/07-inicio/capacidades/atalhos, 01-requisitos-funcionais/04-assistente-ia]
afeta: [api-agente]
atualizado: 2026-12-26
---

# uso-via-assistente

O membro também muda os atalhos do Início pela conversa (`DEC-2201`), como já faz com a [ordem da navegação](../../../../00-compartilhado/capacidades/navegacao-principal/uso-via-assistente/README.md). Vale o ADR-0082 §4.

## Ferramentas

| Ferramenta | Tipo | O que faz aqui | Quem pode usar | Confirmação | Requisitos |
|---|---|---|---|---|---|
| `get_my_preferences` | query | Lê os atalhos escolhidos por quem conversa (`QRY-GetMyPreferences`, campo `homeShortcuts`) | membro adulto, só os próprios | nenhuma | RF-INI-ATALHO-002, RF-INI-ATALHO-003 |
| `update_my_preferences` | command | Põe, tira ou reordena os atalhos de quem conversa, ou volta aos atalhos padrão (`CMD-UpdateMyPreferences`, campo `homeShortcuts`) | membro adulto, só os próprios | nenhuma: a mudança se desfaz do mesmo jeito, e a resposta diz como ficaram os atalhos | RF-INI-ATALHO-002, RF-INI-ATALHO-003 |

As duas já existem no [catálogo de ferramentas](../../../../04-assistente-ia/capacidades/catalogo-de-ferramentas/README.md), e o contrato já tem o campo.

## O que não é feito pelo assistente

- Mudar os atalhos de outro membro: a escolha é de cada um (`RN-INI-ATALHO-002`).
- Pôr mais de quatro atalhos (`RN-INI-ATALHO-001`), ou tirar um por conta própria para abrir lugar.
- Pôr como atalho algo que "Personalizar navegação" não oferece, como uma receita ou um treino específico.
- Mudar atalhos para o dependente com conta: o Início dele não tem essa área (`RF-IDF-MEMBRO-005`). A ordem da navegação ele muda.

## Permissões e limites

- Valem as mesmas opções da tela "Personalizar navegação": seções (ex.: Receitas, Medidas) e destinos que o membro vê no app.
- Um atalho novo entra no fim da lista, a não ser que a pessoa diga a posição. Os outros ficam como estavam, inclusive os atalhos padrão que estiverem aparecendo (`RN-INI-ATALHO-003`).
- Com quatro atalhos, o assistente diz quais são e pergunta qual sai. Nada é gravado antes da resposta.
- "Volta ao padrão" pela conversa muda só o que a pessoa citou: os atalhos ou a ordem da navegação. Na tela, "Restaurar padrão" volta os dois.
- A resposta mostra os atalhos como ficaram e oferece o atalho para "Personalizar navegação".
- Os atalhos novos aparecem em todos os aparelhos do membro (`RF-INI-ATALHO-002`).

## Exemplos de pedidos

| Pedido do usuário | Comportamento esperado |
|---|---|
| "Põe Receitas nos atalhos do Início" | `update_my_preferences` com os atalhos atuais e Receitas no fim; responde "Seus atalhos agora são Medidas e Receitas". |
| "Põe Receitas em primeiro" | A mesma lista, com Receitas em primeiro. |
| "Tira Medidas dos atalhos" | Grava a lista sem Medidas. Se era o único, a área de atalhos some do Início, e a resposta diz isso. |
| "Volta os atalhos para o padrão" | `update_my_preferences` com `homeShortcuts` nulo; a ordem da navegação não muda. |
| "Põe Objetivos também", com quatro atalhos | Diz quais são os quatro e pergunta qual sai. |
| "Põe Receitas nos atalhos da Marina" | Recusa: cada pessoa escolhe os próprios atalhos. |

## Critérios de aceite

```gherkin
Cenário: Pôr um atalho pela conversa
  Dado que o Guilherme tem o atalho Medidas no Início
  Quando ele pede ao assistente "põe Receitas nos atalhos do Início"
  Então o assistente grava sem pedir confirmação e responde com a lista nova
  E o Início mostra os atalhos Medidas e Receitas, nessa ordem

Cenário: Já há quatro atalhos
  Dado que o Guilherme já escolheu quatro atalhos
  Quando ele pede ao assistente "põe Objetivos nos atalhos"
  Então nada é gravado
  E o assistente diz quais são os quatro e pergunta qual sai

Cenário: Voltar só os atalhos ao padrão
  Dado que o Guilherme mudou a ordem da navegação e escolheu atalhos
  Quando ele pede ao assistente "volta os atalhos para o padrão"
  Então o Início volta aos atalhos padrão
  E a ordem da navegação continua como ele deixou

Cenário: Atalhos de outro membro
  Quando o Guilherme pede ao assistente "põe Receitas nos atalhos da Marina"
  Então nada é gravado
  E o assistente explica que cada pessoa escolhe os próprios atalhos

Cenário: Dependente com conta pede um atalho
  Dado que o usuário do chat é a Lia, dependente com conta vinculada
  Quando ela pede "põe Receitas nos atalhos do Início"
  Então nada é gravado
  E o assistente explica que o Início dela não tem atalhos e oferece mudar a ordem da navegação
```
