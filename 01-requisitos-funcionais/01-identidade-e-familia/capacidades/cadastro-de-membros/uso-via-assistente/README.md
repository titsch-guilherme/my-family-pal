---
id: UA-IDF-MEMBRO
status: rascunho
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia/capacidades/cadastro-de-membros, 01-requisitos-funcionais/04-assistente-ia]
afeta: [api-agente]
atualizado: 2026-12-07
---

# uso-via-assistente — cadastro-de-membros

As permissões do assistente são as da matriz `RN-IDF-MEMBRO-012`, aplicadas ao usuário do chat. Ações sobre um menor só são oferecidas a quem é responsável por ele (`RF-IA-LIMITES-006`).

## Ferramentas

| Ferramenta | Tipo | O que faz | Quem pode usar | Confirmação | Requisitos |
|---|---|---|---|---|---|
| `list_family_members` | query | Lista membros visíveis ao usuário, com tipo, papel e status | qualquer membro (pendentes só para administrador) | nenhuma | RF-IDF-FAMILIA-002 |
| `get_member_profile` | query | Perfil de um membro (dados conforme permissão) | qualquer membro | nenhuma | RF-IDF-MEMBRO-002, -008 |
| `add_minor_member` | command | Cria perfil de menor gerenciado com o nome informado | administrador | nenhuma | RF-IDF-MEMBRO-001 |
| `update_member_name` | command | Altera nome de exibição (o próprio, de menor ou de pendente) | conforme `RN-IDF-MEMBRO-010` | nenhuma | RF-IDF-MEMBRO-009 |
| `unlink_minor_account` | command | Desvincula a conta Google do menor | responsável pelo menor | simples | RF-IDF-MEMBRO-006 |
| `convert_minor_to_adult` | command | Converte perfil de menor em adulto | responsável pelo menor | reforçada | RF-IDF-MEMBRO-007 |

Não há ferramenta para excluir conta (`delete_account` é só pela interface, `RF-IDF-AUTH-010`). O convite de vínculo (`create_minor_link_invite`) está em `convites`. Ferramentas dos módulos 02 e 03 que recebem um membro-alvo (ex.: metas de macros da Lia) seguem `RN-IDF-MEMBRO-005`.

## Exemplos de pedidos

| Pedido do usuário | Comportamento esperado |
|---|---|
| "Quem está na família?" | `list_family_members`; lista nomes com papel e selos. |
| "Adiciona a Lia, ela é menor" | Administrador: `add_minor_member(name="Lia")`; responde com cartão "Perfil da Lia criado" e atalho para o perfil. |
| "Coloca a meta de proteína da Lia em 40 g" | Responsável: usa a ferramenta de metas do módulo 02 com o membro-alvo Lia. Não responsável: explica que só o responsável gerencia os dados da Lia. |
| "Coloca a meta de proteína da Jessica em 120 g" | Adulto pedindo sobre outro adulto: usa a ferramenta de metas do módulo 02 com o membro-alvo Jessica, sem restrição (decidido em 2026-12-07, PQ-028). |
| "Exclui minha conta" | O assistente não executa: explica que a exclusão é feita em Perfil > Excluir conta, com reautenticação (`RF-IDF-AUTH-010`; PQ-030, PQ-041). |
| "Muda meu nome para Pedro Henrique" | `update_member_name` no próprio membro. |
| "Tira a conta do Google da Lia" | Confirmação simples e `unlink_minor_account`. |
| "A Lia fez 18 anos, transforma em adulta" | Confirmação reforçada explicando a perda de gestão e a irreversibilidade; `convert_minor_to_adult`. Se não houver conta vinculada, explica que é preciso vincular antes. |

## Permissões e limites

- Nomes ambíguos (dois membros "Pedro"): o assistente pergunta qual, mostrando papel/selo, antes de agir.
- O assistente só devolve dados de perfil que o usuário veria na tela; não revela e-mail de outro adulto a quem não é administrador.
- Menor com conta vinculada usando o assistente: só consultas dos próprios dados e registro do próprio progresso (decidido em 2026-12-07, PQ-026).

## Critérios de aceite

```gherkin
Cenário: Responsável age em nome do menor
  Dado que o usuário do chat é responsável pela Lia
  Quando ele pede "adiciona 30 minutos de bicicleta no treino da Lia"
  Então o assistente executa a ação no perfil da Lia

Cenário: Não responsável tenta agir em nome do menor
  Dado que o usuário do chat é adulto com papel Membro e não é responsável pela Lia
  Quando ele pede "muda a meta de calorias da Lia"
  Então nenhuma alteração é feita
  E o assistente explica que só o responsável pela Lia pode fazer isso

Cenário: Menor com conta tenta alterar a própria meta
  Dado que o usuário do chat é a Lia, menor com conta vinculada
  Quando ela pede "aumenta minha meta de carboidratos"
  Então nenhuma alteração é feita
  E o assistente explica que as metas são definidas pelo responsável
```
