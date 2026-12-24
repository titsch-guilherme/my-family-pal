---
id: UA-TAR-LEMBRETE
status: proposto
deriva_de: [01-requisitos-funcionais/08-tarefas-e-calendario/capacidades/lembretes, 01-requisitos-funcionais/04-assistente-ia]
afeta: [api-agente]
atualizado: 2026-12-24
---

# uso-via-assistente

## Ferramentas

| Ferramenta | Tipo | O que faz | Quem pode usar | Confirmação | Requisitos |
|---|---|---|---|---|---|
| `create_chore` | command | Cria a tarefa já com o lembrete da hora | adulto | simples | RF-TAR-LEMBRETE-002 |
| `create_event` | command | Cria o evento já com os lembretes | adulto | simples | RF-TAR-LEMBRETE-003 |

## Exemplos de pedidos

| Pedido do usuário | Comportamento esperado |
|---|---|
| "Me lembra de levar o lixo às 18h30" | Propõe uma tarefa doméstica para hoje às 18h30, com lembrete, e cria com a confirmação. |

## Permissões e limites

- O lembrete segue quem é responsável pelo item. Se os lembretes da pessoa estão desligados, o assistente avisa e mostra onde ligar.
- Quem não tem permissão não recebe a ferramenta; o serviço confere de novo a cada chamada (`RN-IA-LIMITES-004`).

## O que não é feito pelo assistente

- Ligar a permissão do sistema (`RF-TAR-LEMBRETE-001`), que só a pessoa pode dar no aparelho, e mudar as preferências (`RF-TAR-LEMBRETE-005`).

## Critérios de aceite

```gherkin
Cenário: Lembrete por pedido
  Dado que Guilherme está com os lembretes desligados
  Quando pede "me lembra de levar o lixo às 18h30"
  Então o assistente propõe a tarefa com lembrete
  E avisa que os lembretes estão desligados e onde ligar
```
