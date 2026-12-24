---
id: UA-SAU-EXERCICIO
status: rascunho
deriva_de: [01-requisitos-funcionais/03-saude-e-exercicios/capacidades/exercicios, 01-requisitos-funcionais/04-assistente-ia]
afeta: [api-agente]
atualizado: 2026-12-24
---

# uso-via-assistente — exercicios

Histórico e recordes são dado de **saúde** e, de dependente, também de **dependente**: auditoria minimizada (`RN-IA-LIMITES-010`). Ações sobre dependente só pelo responsável (`RN-IA-LIMITES-008`). As ferramentas de histórico recebem um **membro-alvo** (padrão: o próprio usuário).

## Ferramentas

| Ferramenta | Tipo | O que faz | Quem pode usar | Confirmação | Requisitos |
|---|---|---|---|---|---|
| `search_exercises` | query | Busca na biblioteca (base e da família) por nome, grupo muscular e equipamento | qualquer membro da família | nenhuma | RF-SAU-EXERCICIO-001 |
| `get_exercise` | query | Detalhe: músculos, equipamento, tipo de registro (e modo de tempo), passos | qualquer membro da família | nenhuma | RF-SAU-EXERCICIO-002 |
| `create_custom_exercise` | command | Cria exercício personalizado da família | adulto; dependente com conta | nenhuma | RF-SAU-EXERCICIO-003 |
| `update_custom_exercise` | command | Altera exercício personalizado | adulto; dependente com conta (os que criou) | nenhuma | RF-SAU-EXERCICIO-004 |
| `delete_custom_exercise` | command | Exclui exercício personalizado (sai dos treinos; histórico fica) | adulto; dependente com conta (os que criou) | simples | RF-SAU-EXERCICIO-004 |
| `get_exercise_history` | query | Sessões, séries e 1RM estimado de um membro num exercício | qualquer adulto (inclusive sobre outro adulto); responsável; dependente com conta (o próprio) | nenhuma | RF-SAU-EXERCICIO-005 |
| `list_personal_records` | query | Recordes do membro (num exercício ou os mais recentes) | idem | nenhuma | RF-SAU-EXERCICIO-006 |
| `set_exercise_video` | command | Guarda, troca ou tira o link do YouTube da família num exercício (`RN-SAU-EXERCICIO-009`); o assistente devolve o link, sem abrir nem resumir o vídeo | adulto | nenhuma | RF-SAU-EXERCICIO-007 |

## Exemplos de pedidos

| Pedido do usuário | Comportamento esperado |
|---|---|
| "Que exercício de costas dá pra fazer só com halteres?" | `search_exercises(grupo=costas, equipamento=halteres)`; lista até 5 com o grupo primário. |
| "Quanto eu peguei no supino da última vez?" | `get_exercise_history`; responde "60 kg × 10, 10 e 8 em 5/12; 1RM estimado de 80 kg". |
| "Bati algum recorde essa semana?" | `list_personal_records` dos últimos 7 dias. |
| "Cria o exercício 'subida no caixote com mochila', pernas" | Pergunta o tipo de registro se faltar (por tempo, se é contagem regressiva ou cronômetro); `create_custom_exercise`. |
| "Qual o recorde do Theo na barra fixa?" | Responsável: `list_personal_records(member=Theo)`. Não responsável: explica. |

## Permissões e limites

- O assistente não recomenda cargas, progressões nem exercícios para condições de saúde (decidido em 2026-12-09, SAU-P-14); informa o que foi registrado e o 1RM sempre como "estimado".
- Nomes ambíguos de exercício: mostra as opções como Chips de sugestão.

## O que não é feito pelo assistente

- Editar ou excluir exercício base (só a equipe do produto, PQ-242).

## Critérios de aceite

```gherkin
Cenário: Histórico com 1RM estimado
  Dado que Guilherme fez supino com 60 kg × 10
  Quando pergunta "qual meu 1RM no supino?"
  Então o assistente chama get_exercise_history e responde com "1RM estimado de 80 kg"

Cenário: Excluir personalizado pede confirmação
  Quando o usuário pede "apaga o exercício subida no caixote"
  Então o assistente mostra "Confirmar" e "Cancelar" antes de delete_custom_exercise

Cenário: Histórico de dependente
  Dado que o usuário do chat é membro adulto sem ser responsável pelo Theo
  Quando pergunta o histórico do Theo
  Então o assistente explica que só os responsáveis veem os dados do Theo
```
