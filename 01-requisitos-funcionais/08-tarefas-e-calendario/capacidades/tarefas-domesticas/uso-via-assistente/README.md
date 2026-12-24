---
id: UA-TAR-CHORE
status: proposto
deriva_de: [01-requisitos-funcionais/08-tarefas-e-calendario/capacidades/tarefas-domesticas, 01-requisitos-funcionais/04-assistente-ia]
afeta: [api-agente]
atualizado: 2026-12-24
---

# uso-via-assistente

## Ferramentas

| Ferramenta | Tipo | O que faz | Quem pode usar | Confirmação | Requisitos |
|---|---|---|---|---|---|
| `create_chore` | command | Cria uma tarefa doméstica, com ou sem repetição | adulto | simples | RF-TAR-CHORE-001, RF-TAR-CHORE-004, RF-TAR-CHORE-005, RF-TAR-CHORE-006, RF-TAR-CHORE-007 |
| `list_tasks` | query | Lista pendências e próximas | qualquer membro (dependente: só as próprias e as livres) | nenhuma | RF-TAR-CHORE-002, RF-TAR-CHORE-003 |
| `claim_task` | command | Pega para si, ou devolve, uma tarefa livre | adulto; dependente com conta | nenhuma | RF-TAR-CHORE-005 |

## Exemplos de pedidos

| Pedido do usuário | Comportamento esperado |
|---|---|
| "Coloca trocar o filtro do ar a cada 3 meses" | Pergunta se conta da data ou de quando for feita, mostra o resumo e chama `create_chore` com a confirmação. |
| "O que está atrasado?" | Chama `list_tasks` e lista as pendências com a data original. |

## Permissões e limites

- As mesmas da tela: só adultos criam; o dependente com conta marca as próprias e as livres.
- Quem não tem permissão não recebe a ferramenta; o serviço confere de novo a cada chamada (`RN-IA-LIMITES-004`).

## O que não é feito pelo assistente

- Escolher sozinho o responsável por uma tarefa: sem essa informação, o assistente pergunta.

## Critérios de aceite

```gherkin
Cenário: Revezamento por pedido
  Quando Guilherme pede "eu e a Jessica revezamos a louça todo dia"
  Então o assistente mostra a tarefa com revezamento, a ordem e quem começa
  E só cria depois da confirmação

Cenário: Falta o responsável
  Quando Guilherme pede "coloca lavar o carro no sábado"
  Então o assistente pergunta de quem é a tarefa ou se ela fica livre
```
