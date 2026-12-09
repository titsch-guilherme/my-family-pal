---
id: UA-SAU-OBJETIVO
status: rascunho
deriva_de: [01-requisitos-funcionais/03-saude-e-exercicios/capacidades/objetivos, 01-requisitos-funcionais/04-assistente-ia]
afeta: [api-agente]
atualizado: 2026-12-07
---

# uso-via-assistente — objetivos

Dado de **saúde** e de **dependente**: auditoria minimizada (`RN-IA-LIMITES-010`). Ações sobre dependente só pelo responsável (`RN-IA-LIMITES-008`); entre adultos não há restrição (`RN-IA-LIMITES-009`, (decidido em 2026-12-07, PQ-028 e PQ-144)). Toda ferramenta recebe um membro-alvo (padrão: o próprio usuário).

## Ferramentas

| Ferramenta | Tipo | O que faz | Quem pode usar | Confirmação | Requisitos |
|---|---|---|---|---|---|
| `list_goals` | query | Lista objetivos do membro-alvo, com andamento | qualquer adulto (inclusive sobre outro adulto); responsável (dependente); dependente com conta (os próprios) | nenhuma | RF-SAU-OBJETIVO-001, -003, -007 |
| `get_goal` | query | Detalhe e andamento de um objetivo | idem | nenhuma | RF-SAU-OBJETIVO-003 |
| `create_goal` | command | Cria objetivo (tipo, valor atual, alvo, prazo) | qualquer adulto (inclusive sobre outro adulto); responsável (dependente) | nenhuma | RF-SAU-OBJETIVO-002, -007 |
| `update_goal` | command | Altera alvo, prazo, título ou estado (concluir, arquivar, reativar) | qualquer adulto (inclusive sobre outro adulto); responsável (dependente) | nenhuma | RF-SAU-OBJETIVO-004, -005 |
| `delete_goal` | command | Exclui objetivo e seus registros | qualquer adulto (inclusive sobre outro adulto); responsável (dependente) | simples (só registro inicial); **reforçada** se houver outros registros (decidido em 2026-12-09, SAU-P-12) | RF-SAU-OBJETIVO-006 |

## Exemplos de pedidos

| Pedido do usuário | Comportamento esperado |
|---|---|
| "Como está meu objetivo de peso?" | `list_goals`/`get_goal`; responde "82,4 kg, meta 78 kg, 45% concluído, faltam 4,4 kg". |
| "Cria um objetivo: chegar a 78 kg, estou com 86" | `create_goal(type=peso, current=86, target=78)`; mostra o cartão. |
| "Muda minha meta de peso para 80" | Entende como alvo do objetivo de peso (não macros); `update_goal`. Em caso de dúvida entre "meta de macros" e "objetivo", pergunta. |
| "Cria objetivo de ganho de massa de 56 kg para o Pedro" | Responsável: `create_goal` com alvo Pedro. Não responsável: explica. |
| "Arquiva o objetivo da cintura" | `update_goal(status=arquivado)`. |
| "Apaga o objetivo de peso" | Com registros: confirmação reforçada citando a quantidade de registros e oferecendo arquivar; só então `delete_goal`. |

## Permissões e limites

- Dependente com conta vinculada: as ferramentas de objetivos só sobre os próprios objetivos (decidido em 2026-12-07, PQ-026; revisto em 2026-12-08: pode criar e alterar).
- Adultos veem e alteram objetivos de outros adultos (decidido em 2026-12-07, PQ-028 e PQ-144).
- Para dependentes, o assistente repete o aviso de que não substitui profissional de saúde na criação (decidido em 2026-12-09, SAU-P-11) e não dá recomendações de saúde.

## O que não é feito pelo assistente

- Excluir objetivos em massa (`RN-IA-LIMITES-006`).
- Sugerir alvos ou prazos "ideais" como recomendação de saúde.

## Critérios de aceite

```gherkin
Cenário: Criar objetivo próprio
  Dado que o usuário do chat é membro adulto
  Quando pede "quero chegar a 78 kg, hoje estou com 86"
  Então o assistente chama create_goal sem confirmação e mostra o cartão com 0% concluído

Cenário: Exclusão com histórico
  Dado que o objetivo tem 12 registros
  Quando o usuário pede para apagá-lo
  Então o assistente exige confirmação reforçada informando os 12 registros e oferece arquivar

Cenário: Outro adulto
  Quando o usuário pergunta "como está o objetivo da Marina?" e Marina é adulta
  Então o assistente chama list_goals com a Marina como alvo e responde (decidido em 2026-12-07, PQ-028)
```
