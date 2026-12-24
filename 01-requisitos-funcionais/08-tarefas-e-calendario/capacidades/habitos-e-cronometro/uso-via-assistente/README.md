---
id: UA-TAR-HABITO
status: proposto
deriva_de: [01-requisitos-funcionais/08-tarefas-e-calendario/capacidades/habitos-e-cronometro, 01-requisitos-funcionais/04-assistente-ia]
afeta: [api-agente]
atualizado: 2026-12-24
---

# uso-via-assistente

## Ferramentas

| Ferramenta | Tipo | O que faz | Quem pode usar | Confirmação | Requisitos |
|---|---|---|---|---|---|
| `get_habit_progress` | query | Mostra os dias feitos, a sequência e o recorde de uma rotina | qualquer membro (dependente: só as próprias) | nenhuma | RF-TAR-HABITO-001, RF-TAR-HABITO-002 |

## Exemplos de pedidos

| Pedido do usuário | Comportamento esperado |
|---|---|
| "Como está meu devocional este mês?" | Chama `get_habit_progress` e responde os dias feitos e a sequência, sem listar os dias em branco como falhas. |
| "Põe um cronômetro de 2 minutos" | Explica que o cronômetro é aberto na tarefa e oferece o caminho. |

## Permissões e limites

- O dependente com conta só consulta os próprios hábitos.
- Quem não tem permissão não recebe a ferramenta; o serviço confere de novo a cada chamada (`RN-IA-LIMITES-004`).

## O que não é feito pelo assistente

- Usar o cronômetro (`RF-TAR-HABITO-004`), que roda no aparelho. A duração (`RF-TAR-HABITO-003`) é definida com `create_routine`, `create_chore` e `update_task`.

## Critérios de aceite

```gherkin
Cenário: Sem cobrança na resposta
  Dado que Jessica não fez "Devocional" em três dias do mês
  Quando pergunta como está o hábito
  Então o assistente responde quantos dias ela fez e a sequência atual
  E não diz que ela falhou
```
