---
id: UA-IDF-MEMBRO
status: rascunho
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia/capacidades/cadastro-de-membros, 01-requisitos-funcionais/04-assistente-ia]
afeta: [api-agente]
atualizado: 2026-12-18
---

# uso-via-assistente — cadastro-de-membros

As permissões do assistente são as da matriz `RN-IDF-MEMBRO-012`, aplicadas ao usuário do chat. Ações sobre um dependente só são oferecidas a quem é responsável por ele (`RF-IA-LIMITES-006`).

## Ferramentas

| Ferramenta | Tipo | O que faz | Quem pode usar | Confirmação | Requisitos |
|---|---|---|---|---|---|
| `list_family_members` | query | Lista membros visíveis ao usuário, com tipo, papel e status | qualquer membro (pendentes só para administrador) | nenhuma | RF-IDF-FAMILIA-002 |
| `get_member_profile` | query | Perfil de um membro (dados conforme permissão) | qualquer membro | nenhuma | RF-IDF-MEMBRO-002, -008 |
| `add_dependent_member` | command | Cria perfil de dependente com o nome informado | qualquer adulto ativo (revisto em 2026-12-13, DIV-015) | nenhuma | RF-IDF-MEMBRO-001 |
| `update_member_name` | command | Altera nome de exibição (o próprio, de dependente ou de pendente) | conforme `RN-IDF-MEMBRO-010` | nenhuma | RF-IDF-MEMBRO-009 |
| `unlink_dependent_account` | command | Desvincula a conta Google do dependente | responsável pelo dependente | simples | RF-IDF-MEMBRO-006 |
| `convert_dependent_to_adult` | command | Converte perfil de dependente em adulto | responsável pelo dependente | reforçada | RF-IDF-MEMBRO-007 |
| `get_my_preferences` | query | Idioma, unidades e navegação de quem conversa (`QRY-GetMyPreferences`) | qualquer membro, inclusive dependente com conta vinculada, só as próprias | nenhuma | RF-IDF-MEMBRO-011, -012 |
| `update_my_preferences` | command | Muda o idioma ou as unidades de quem conversa (`CMD-UpdateMyPreferences`; r27, IDF-P-29) | qualquer membro, inclusive dependente com conta vinculada, só as próprias | nenhuma: a mudança se desfaz do mesmo jeito, e a resposta diz o que mudou | RF-IDF-MEMBRO-011 C08, -012 C07 |

O que a tela Preferências faz, o assistente também faz (IDF-P-29, revista na r27 a pedido do responsável: "tudo feito na app pode ser feito pelo assistente"). `CMD-UpdateMyPreferences` passa a ser ferramenta (ADR-0082 §4, que substitui o §5 do ADR-0070). Aqui ficam o idioma e as unidades; a ordem da navegação e os atalhos do Início entram nos "uso via assistente" dos módulos 00 e 07, nas próximas rodadas deles. No iPhone, o idioma do app só muda nos Ajustes do sistema (`RN-IDF-MEMBRO-016`): o assistente oferece o atalho para os Ajustes, como a tela. O assistente responde no idioma escolhido (`RN-IDF-MEMBRO-015`) e mostra pesos, medidas, cargas e alimentos nas unidades do usuário do chat (`RN-IDF-MEMBRO-018`).

Não há ferramenta para excluir conta (`delete_account` é só pela interface, `RF-IDF-AUTH-010`). O convite de vínculo (`create_dependent_link_invite`) está em `convites`. Ferramentas dos módulos 02 e 03 que recebem um membro-alvo (ex.: metas de macros da Lia) seguem `RN-IDF-MEMBRO-005`.

## Exemplos de pedidos

| Pedido do usuário | Comportamento esperado |
|---|---|
| "Quem está na família?" | `list_family_members`; lista nomes com papel e selos. |
| "Adiciona a Lia, ela é dependente" | Adulto ativo (administrador ou membro): `add_dependent_member(name="Lia")`; responde com cartão "Perfil da Lia criado" e atalho para o perfil. |
| "Coloca a meta de proteína da Lia em 40 g" | Responsável: usa a ferramenta de metas do módulo 02 com o membro-alvo Lia. Não responsável: explica que só o responsável gerencia os dados da Lia. |
| "Coloca a meta de proteína da Jessica em 120 g" | Adulto pedindo sobre outro adulto: usa a ferramenta de metas do módulo 02 com o membro-alvo Jessica, sem restrição (decidido em 2026-12-07, PQ-028). |
| "Exclui minha conta" | O assistente não executa: explica que a exclusão é feita em Perfil > Excluir conta, com reautenticação (`RF-IDF-AUTH-010`; PQ-030, PQ-041). |
| "Muda meu nome para Pedro Henrique" | `update_member_name` no próprio membro. |
| "Quero ver as cargas em libras" | `update_my_preferences` passando só "Carga dos treinos" para lb; responde "Cargas em lb. As outras unidades ficaram como estavam" e o atalho para Preferências > Unidades. |
| "Usa o sistema imperial" | `update_my_preferences` com o modo simples Imperial (EUA): os quatro grupos mudam juntos. |
| "Muda o app para inglês" | No Android e no web: `update_my_preferences(language="en-US")`, e o app passa a aparecer em en-US. No iPhone: explica que a Apple só troca o idioma nos Ajustes e oferece o atalho para lá. |
| "Fala comigo em português" | Responde em pt-BR a partir dali, sem mudar o idioma do app, e pergunta se é para mudar o app também. |
| "Tira a conta do Google da Lia" | Confirmação simples e `unlink_dependent_account`. |
| "A Lia fez 18 anos, transforma em adulta" | Confirmação reforçada explicando a perda de gestão e a irreversibilidade; `convert_dependent_to_adult`. Se não houver conta vinculada, explica que é preciso vincular antes. |

## Permissões e limites

- Nomes ambíguos (dois membros "Pedro"): o assistente pergunta qual, mostrando papel/selo, antes de agir.
- O assistente só devolve dados de perfil que o usuário veria na tela; não revela e-mail de outro adulto a quem não é administrador.
- Dependente com conta vinculada usando o assistente: consultas dos próprios dados, registro do próprio progresso, alteração das próprias metas, objetivos e treinos (decidido em 2026-12-07, PQ-026; revisto em 2026-12-08, revisão r01) e das próprias preferências (r27, IDF-P-28). Nada sobre outros membros nem ações de família.
- `update_my_preferences` só muda as preferências de quem conversa: "põe a Lia em libras" é recusado, porque as preferências são de cada conta (`RN-IDF-MEMBRO-018`).

## Critérios de aceite

```gherkin
Cenário: Responsável age em nome do dependente
  Dado que o usuário do chat é responsável pela Lia
  Quando ele pede "adiciona 30 minutos de bicicleta no treino da Lia"
  Então o assistente executa a ação no perfil da Lia

Cenário: Membro adulto age em nome do dependente (revisto em 2026-12-13, DIV-015)
  Dado que o usuário do chat é adulto com papel Membro
  Quando ele pede "muda a meta de calorias da Lia"
  Então o assistente executa a ação, porque todo adulto ativo é responsável pela Lia (RN-IDF-MEMBRO-004)

Cenário: Não responsável tenta agir em nome do dependente
  Dado que o usuário do chat é o Theo, dependente com conta vinculada
  Quando ele pede "muda a meta de calorias da Lia"
  Então nenhuma alteração é feita
  E o assistente explica que só um adulto da família pode fazer isso

Cenário: Dependente com conta altera a própria meta (revisto em 2026-12-08)
  Dado que o usuário do chat é a Lia, dependente com conta vinculada
  Quando ela pede "aumenta minha meta de carboidratos"
  Então o assistente segue a confirmação da ferramenta e altera só a meta da Lia
  E a alteração fica registrada com a Lia como autora

Cenário: Dependente com conta tenta alterar a meta de outro membro
  Dado que o usuário do chat é a Lia, dependente com conta vinculada
  Quando ela pede "aumenta a meta de proteína do papai"
  Então nenhuma alteração é feita
  E o assistente explica que ela só altera os próprios dados

Cenário: Assistente mostra valores nas unidades de quem pergunta (r27)
  Dado que o usuário do chat usa lb na "Carga dos treinos"
  Quando ele pergunta "qual foi minha maior carga no supino?"
  Então o assistente responde em lb, convertendo o valor guardado em kg

Cenário: Assistente muda as unidades a pedido (r27, IDF-P-29)
  Dado que o usuário do chat usa o sistema Internacional
  Quando ele pede "quero ver as cargas em libras"
  Então o assistente passa só "Carga dos treinos" para lb
  E diz o que mudou e oferece o atalho para Preferências > Unidades

Cenário: Assistente não muda a preferência de outro membro (r27)
  Dado que o usuário do chat é o Guilherme
  Quando ele pede "põe a Lia em libras"
  Então nenhuma preferência é alterada
  E o assistente explica que cada pessoa escolhe as próprias unidades

Cenário: No iPhone, o assistente leva aos Ajustes para trocar o idioma (r27)
  Dado que o usuário do chat está no iPhone
  Quando ele pede "muda o app para inglês"
  Então o assistente não grava o idioma na conta
  E oferece o atalho para os Ajustes do sistema, na página do My Family Pal
```
