---
id: UA-TAR-QUADRO
status: proposto
deriva_de: [01-requisitos-funcionais/08-tarefas-e-calendario/capacidades/quadro-de-tarefas, 01-requisitos-funcionais/04-assistente-ia]
afeta: [api-agente]
atualizado: 2026-12-24
---

# uso-via-assistente

## Ferramentas

| Ferramenta | Tipo | O que faz | Quem pode usar | Confirmação | Requisitos |
|---|---|---|---|---|---|
| `list_tasks` | query | Lista tarefas de um dia ou período, por membro e situação | qualquer membro (dependente: só as próprias e as livres) | nenhuma | RF-TAR-QUADRO-001, RF-TAR-QUADRO-002, RF-TAR-QUADRO-004, RF-TAR-QUADRO-009 |
| `complete_task` | command | Marca ou desmarca uma ocorrência como feita | adulto; dependente com conta (as próprias e as livres) | nenhuma | RF-TAR-QUADRO-005, RF-TAR-QUADRO-009 |
| `skip_task` | command | Pula uma ocorrência ou desfaz o pulo | adulto | nenhuma | RF-TAR-QUADRO-006 |
| `update_task` | command | Muda uma tarefa, com o alcance | adulto | simples quando muda "esta e as próximas"; senão, nenhuma | RF-TAR-QUADRO-007 |
| `delete_task` | command | Exclui uma tarefa, com o alcance | adulto | simples; reforçada em "excluir tudo" | RF-TAR-QUADRO-008 |

## Exemplos de pedidos

| Pedido do usuário | Comportamento esperado |
|---|---|
| "O que falta fazer hoje?" | Chama `list_tasks` para hoje e separa pendências, tarefas domésticas e rotinas, sem tom de cobrança nas rotinas. |
| "Já levei o lixo" | Chama `complete_task`. Se houver mais de uma tarefa parecida, pergunta qual. |
| "Tira a rotina de moer café" | Mostra o que será perdido e pede confirmação antes de `delete_task`. |

## Permissões e limites

- O dependente com conta só consulta e marca o que é dele ou está livre. Tarefas de outro membro não aparecem nas respostas para ele.
- Quem não tem permissão não recebe a ferramenta; o serviço confere de novo a cada chamada (`RN-IA-LIMITES-004`).

## O que não é feito pelo assistente

- Filtrar o quadro e esconder partes do dia (`RF-TAR-QUADRO-003`): são escolhas de exibição do aparelho.

## Critérios de aceite

```gherkin
Cenário: Rotina de ontem não vira cobrança
  Dado que a rotina "Fio dental" não foi feita ontem
  Quando Guilherme pergunta "o que ficou para trás?"
  Então o assistente lista só as tarefas domésticas pendentes
  E não menciona a rotina como atrasada

Cenário: Dependente pede a tarefa de outro
  Dado que Theo é dependente com conta vinculada
  Quando pede "marca a tarefa da Maya"
  Então o assistente explica que ele só pode marcar as próprias tarefas e as livres
```
