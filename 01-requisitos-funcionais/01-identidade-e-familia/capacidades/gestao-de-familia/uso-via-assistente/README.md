---
id: UA-IDF-FAMILIA
status: rascunho
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia/capacidades/gestao-de-familia, 01-requisitos-funcionais/04-assistente-ia]
afeta: [api-agente]
atualizado: 2026-12-07
---

# uso-via-assistente — gestao-de-familia

## Ferramentas

| Ferramenta | Tipo | O que faz | Quem pode usar | Confirmação | Requisitos |
|---|---|---|---|---|---|
| `get_family` | query | Nome da família, administradores e contagem de membros | qualquer membro | nenhuma | RF-IDF-FAMILIA-002 |
| `rename_family` | command | Altera o nome da família | administrador | simples | RF-IDF-FAMILIA-003 |
| `promote_member_to_admin` | command | Torna um adulto ativo administrador | administrador | simples | RF-IDF-FAMILIA-004 |
| `revoke_admin_role` | command | Retira o papel de administrador (de outro ou de si) | administrador | simples | RF-IDF-FAMILIA-005 |
| `remove_member` | command | Remove adulto ativo ou perfil de dependente | administrador (adulto); qualquer adulto ativo, no caso de dependente (revisto em 2026-12-13, DIV-015) | reforçada | RF-IDF-FAMILIA-006, -007 |
| `leave_family` | command | O próprio usuário sai da família | adulto ativo | reforçada | RF-IDF-FAMILIA-008 |

A lista de membros (`list_family_members`) está em `cadastro-de-membros`.

## Exemplos de pedidos

| Pedido do usuário | Comportamento esperado |
|---|---|
| "Quem são os administradores?" | `get_family`; responde com os nomes. |
| "Torna a Marina administradora" | Administrador: confirmação simples e `promote_member_to_admin`. Membro: explica que só administradores mudam papéis. |
| "Tira a Marina da família" | Confirmação reforçada com o impacto (perde acesso, destino dos dados) antes de `remove_member`. |
| "Remove a Lia" | Confirmação reforçada dizendo que o perfil e os dados da Lia serão apagados e que não dá para desfazer. |
| "Quero sair da família" | Se permitido, confirmação reforçada e `leave_family`. Se for o último administrador com outros adultos, explica que precisa promover alguém antes. |

## Permissões e limites

- As mesmas regras da interface valem aqui (`RN-IDF-FAMILIA-001` a `RN-IDF-FAMILIA-009`). O serviço recusa qualquer violação, e o assistente repassa a explicação ao usuário.
- Saída que **excluiria a família** (único adulto ativo) não é executada pelo assistente: ele explica o impacto e indica o caminho na tela Perfil (decidido em 2026-12-07, PQ-041).
- Criar a primeira família não é feito pelo assistente nesta fase: o assistente fica dentro da área principal, que exige família (decidido em 2026-12-07, PQ-022).

## Critérios de aceite

```gherkin
Cenário: Remoção pelo assistente exige confirmação reforçada
  Dado que o usuário do chat é administrador
  Quando ele pede "remove a Marina da família"
  Então o assistente mostra o impacto e um botão de ação destrutiva "Remover Marina"
  E só chama remove_member depois do toque no botão

Cenário: Membro tenta promover alguém
  Dado que o usuário do chat tem papel Membro
  Quando ele pede "torna o Pedro administrador"
  Então nada é alterado
  E o assistente explica que só administradores podem mudar papéis

Cenário: Assistente não exclui a família
  Dado que o usuário do chat é o único adulto ativo
  Quando ele pede "sai da família"
  Então o assistente explica que isso excluiria a família e indica Perfil > Sair da família
  E não executa leave_family
```
