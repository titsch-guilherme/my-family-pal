---
id: UA-TAR-ESTRELA
status: proposto
deriva_de: [01-requisitos-funcionais/08-tarefas-e-calendario/capacidades/estrelas-e-recompensas, 01-requisitos-funcionais/04-assistente-ia]
afeta: [api-agente]
atualizado: 2026-12-24
---

# uso-via-assistente

## Ferramentas

| Ferramenta | Tipo | O que faz | Quem pode usar | Confirmação | Requisitos |
|---|---|---|---|---|---|
| `get_stars` | query | Mostra o saldo e o histórico de estrelas | qualquer membro (dependente: só as próprias) | nenhuma | RF-TAR-ESTRELA-003 |
| `list_rewards` | query | Lista as recompensas | qualquer membro (dependente: só as que valem para ele) | nenhuma | RF-TAR-ESTRELA-004 |
| `redeem_reward` | command | Resgata uma recompensa; para o dependente, faz o pedido | qualquer membro (dependente: só para si) | simples | RF-TAR-ESTRELA-005 |
| `adjust_stars` | command | Dá ou tira estrelas, com motivo | adulto | simples | RF-TAR-ESTRELA-006 |

## Exemplos de pedidos

| Pedido do usuário | Comportamento esperado |
|---|---|
| "Quantas estrelas a Maya tem?" | Chama `get_stars` e responde o saldo. |
| "Dá 5 estrelas para o Theo por ter ajudado a avó" | Mostra quantidade, membro e motivo e chama `adjust_stars` com a confirmação. |

## Permissões e limites

- O dependente com conta só consulta as próprias estrelas e pede resgates para si.
- Quem não tem permissão não recebe a ferramenta; o serviço confere de novo a cada chamada (`RN-IA-LIMITES-004`).

## O que não é feito pelo assistente

- Criar, mudar e excluir recompensas e decidir pedidos (`RF-TAR-ESTRELA-004` e parte do `-005`): são combinados da família, feitos na tela. O assistente também não compara membros.

## Critérios de aceite

```gherkin
Cenário: Pergunta de comparação
  Quando Theo pergunta "quem tem mais estrelas?"
  Então o assistente mostra só o saldo dele
  E não compara com outros membros

Cenário: Resgate sem saldo
  Dado que a Maya tem 7 estrelas
  Quando Jessica pede para resgatar para ela uma recompensa de 10
  Então o assistente diz que faltam 3 e não resgata
```
