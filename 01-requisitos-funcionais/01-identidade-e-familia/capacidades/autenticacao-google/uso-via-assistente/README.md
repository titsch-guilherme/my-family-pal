---
id: UA-IDF-AUTH
status: rascunho
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia/capacidades/autenticacao-google, 01-requisitos-funcionais/04-assistente-ia]
afeta: [api-agente]
atualizado: 2026-12-24
---

# uso-via-assistente — autenticacao-google

## Ferramentas

Nenhuma. A autenticação é **pré-condição** do assistente, não uma ação dele: o assistente só existe dentro de uma sessão válida e age com a identidade e as permissões do usuário dessa sessão (`RF-IA-LIMITES-001`).

## O que não é feito pelo assistente

| Ação | Motivo |
|---|---|
| Entrar com Google | Exige interação do usuário com a tela do Google; o assistente não recebe nem manipula credenciais. |
| Sair da conta | Ação de dispositivo e de segurança. O assistente pode orientar onde fica a opção ("Perfil → Sair da conta"), mas não a executa. |
| Excluir a conta | Ação irreversível sobre dados pessoais: só pela interface, com reautenticação e confirmação reforçada (`RN-IDF-AUTH-010`). O assistente explica onde fica ("Perfil → Excluir conta"), mas não executa (PQ-030, PQ-041). |
| Conversar com a conta bloqueada | O assistente recusa a mensagem como os outros serviços, e o app mostra a tela "Sua conta está bloqueada" (`RF-IDF-AUTH-012`). O assistente não informa o motivo nem desbloqueia. |
| Trocar de conta ou agir como outro usuário | Proibido: o assistente nunca assume outra identidade (`RF-IA-LIMITES-001`). |

## Critérios de aceite

```gherkin
Cenário: Pedido para sair da conta
  Dado que o usuário está no chat do assistente
  Quando ele pede "me desconecta do app"
  Então o assistente explica que a saída é feita em Perfil > Sair da conta
  E não encerra a sessão por conta própria

Cenário: Sessão expirada durante a conversa
  Dado que a sessão do usuário expirou
  Quando ele envia uma mensagem ao assistente
  Então nenhuma ferramenta é executada
  E o app leva o usuário à introdução para entrar de novo (RF-IDF-AUTH-006)
```
