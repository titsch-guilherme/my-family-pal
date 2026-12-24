---
id: UA-TAR-ROTINA
status: proposto
deriva_de: [01-requisitos-funcionais/08-tarefas-e-calendario/capacidades/rotinas, 01-requisitos-funcionais/04-assistente-ia]
afeta: [api-agente]
atualizado: 2026-12-24
---

# uso-via-assistente

## Ferramentas

| Ferramenta | Tipo | O que faz | Quem pode usar | Confirmação | Requisitos |
|---|---|---|---|---|---|
| `create_routine` | command | Cria uma rotina | adulto | simples | RF-TAR-ROTINA-001, RF-TAR-ROTINA-003 |
| `list_tasks` | query | Mostra as rotinas de um dia, inclusive as de dias passados que ficaram em branco | qualquer membro (dependente: só as próprias) | nenhuma | RF-TAR-ROTINA-002 |

## Exemplos de pedidos

| Pedido do usuário | Comportamento esperado |
|---|---|
| "Cria uma rotina de fio dental para mim toda noite" | Mostra o resumo e, com a confirmação, chama `create_routine`. |
| "Me lembra de tomar café toda manhã" | Explica que rotinas não têm lembrete e oferece criar a rotina ou uma tarefa doméstica com hora. |

## Permissões e limites

- Dependente com conta não cria rotina; o assistente diz que um adulto pode criar.
- Quem não tem permissão não recebe a ferramenta; o serviço confere de novo a cada chamada (`RN-IA-LIMITES-004`).

## O que não é feito pelo assistente

- Cobrar ou resumir rotinas não feitas por iniciativa própria (`RN-TAR-ROTINA-005`).

## Critérios de aceite

```gherkin
Cenário: Criar rotina por pedido
  Quando Jessica pede "cria a rotina Colocar ração de manhã e à noite para mim"
  Então o assistente mostra título, membro, repetição e as duas partes do dia
  E só cria depois da confirmação
```
