---
id: UA-IDF-CONVITE
status: rascunho
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia/capacidades/convites, 01-requisitos-funcionais/04-assistente-ia]
afeta: [api-agente, app-android, app-ios, web-app]
atualizado: 2026-12-07
---

# uso-via-assistente — convites

O assistente cria e gerencia convites **com as permissões do usuário do chat** (`RF-IA-LIMITES-001`). Ele nunca envia o convite: devolve um cartão com o botão "Compartilhar convite", que abre a folha de compartilhamento nativa no dispositivo do usuário (`RF-IA-CONVERSA-010`). O toque nesse botão é o ato de envio, feito pelo próprio usuário.

## Ferramentas

| Ferramenta | Tipo | O que faz | Quem pode usar | Confirmação | Requisitos |
|---|---|---|---|---|---|
| `create_invite` | command | Cria convite de adulto e membro pendente com o nome informado; devolve cartão com link, validade e botão "Compartilhar convite" | administrador (decidido em 2026-12-07, PQ-024) | nenhuma (o envio depende do toque do usuário) | RF-IDF-CONVITE-001, -002, -003 |
| `list_pending_invites` | query | Lista membros pendentes e o estado de cada convite (válido até / expirado) | administrador | nenhuma | RF-IDF-CONVITE-003 |
| `share_invite_again` | query + ação no dispositivo | Devolve cartão com o link válido de um pendente (`QRY-GetInviteShareLink`, proposta) e o botão que abre o compartilhamento nativo; não muda estado | administrador | nenhuma | RF-IDF-CONVITE-006 |
| `renew_invite` | command | Gera novo link para pendente com convite expirado; invalida o anterior | administrador | nenhuma | RF-IDF-CONVITE-008 |
| `cancel_invite` | command | Cancela o convite e remove o membro pendente | administrador | simples | RF-IDF-CONVITE-007 |
| `create_dependent_link_invite` | command | Cria convite de vínculo para perfil de dependente sem conta; devolve cartão com botão de compartilhar | responsável pelo dependente | nenhuma | RF-IDF-CONVITE-014 |

## Exemplos de pedidos

| Pedido do usuário | Comportamento esperado |
|---|---|
| "Convida o Pedro para a família" | Administrador: chama `create_invite(name="Pedro")`; responde "Criei o convite do Pedro (vale por 7 dias). Toque em Compartilhar para escolher como enviar." com o cartão. Membro: explica que só administradores convidam e quem são eles. |
| "Adiciona a Lia, ela tem 8 anos" | Entende que é dependente e usa `add_dependent_member` (ver `cadastro-de-membros`), não `create_invite`. Se a idade não estiver clara, pergunta "A Lia é menor de idade?". |
| "Manda o convite do Pedro por WhatsApp" | Explica que o canal é escolhido no menu de compartilhamento do celular e entrega o cartão com o botão. Não envia mensagem. |
| "Quem ainda não aceitou o convite?" | `list_pending_invites`; lista nomes e validade. |
| "Cancela o convite do Pedro" | Mostra confirmação simples ("Cancelar o convite de Pedro? O link deixa de funcionar."); só chama `cancel_invite` após o botão Confirmar. |
| "O convite do Pedro expirou, manda de novo" | `renew_invite`; entrega cartão com o novo link. |

## Permissões e limites

- Ferramentas de convite só são oferecidas ao assistente quando o usuário do chat tem permissão (matriz em `RN-IDF-MEMBRO-012`). Se um membro sem permissão pedir, o assistente explica e não tenta caminhos alternativos.
- Dois membros pendentes com o mesmo nome: o assistente pergunta qual (mostrando data do convite) antes de agir.
- O assistente não lê nem repete o token do convite fora do cartão de compartilhamento.

## O que não é feito pelo assistente

| Ação | Motivo |
|---|---|
| Enviar o convite por um canal (e-mail, SMS, WhatsApp) | Regra do produto: o canal é escolhido pelo usuário na folha nativa (`RN-IDF-CONVITE-005`). |
| Aceitar um convite | O aceite é feito pelo convidado, com o login dele, na tela de aceite. |

## Critérios de aceite

```gherkin
Cenário: Administrador convida pelo assistente
  Dado que o usuário do chat é administrador
  Quando ele pede "convida o Pedro"
  Então o assistente cria o convite e o membro pendente "Pedro"
  E mostra um cartão com o botão "Compartilhar convite"
  E, ao tocar no botão, abre a folha de compartilhamento nativa do dispositivo

Cenário: Membro sem permissão pede convite
  Dado que o usuário do chat tem papel Membro
  Quando ele pede "convida o Pedro"
  Então nenhum convite é criado
  E o assistente explica que apenas administradores podem convidar

Cenário: Cancelamento exige confirmação
  Dado que o usuário do chat é administrador e "Pedro" está pendente
  Quando ele pede "cancela o convite do Pedro"
  Então o assistente mostra a confirmação antes de cancelar
  E só cancela depois que o usuário toca em Confirmar
```
