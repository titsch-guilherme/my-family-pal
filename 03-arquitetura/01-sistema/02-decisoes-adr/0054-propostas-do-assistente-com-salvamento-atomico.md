---
id: ADR-0054
status: aprovado
deriva_de: [01-requisitos-funcionais/04-assistente-ia (RF-IA-PLANOS-001, RF-IA-REGISTRO-001, RF-IA-RECEITA-001; RN-IA-PLANOS-002, -003, -006; RN-IA-LIMITES-005), ADR-0017, ADR-0056]
afeta: [api-agente, servico-saude, servico-alimentacao, codigo/contratos/agent]
atualizado: 2026-12-13
aprovado_em: 2026-12-13   # revisão holística (04-assistente-ia)
---

# ADR-0054 — Propostas do assistente: validadas pelo sistema e salvas de uma vez

## Contexto

Três capacidades do módulo 04 produzem conteúdo: um plano de treino, uma refeição a registrar, uma receita lida de uma foto. Em todas, o modelo monta algo que a pessoa precisa ver inteiro antes de aceitar, e aceitar significa vários commands (um plano são vários treinos e mais a definição do plano).

Se o modelo chamasse os commands um a um, a pessoa confirmaria às cegas, uma falha no meio deixaria metade salva, e o modelo poderia salvar algo diferente do que mostrou.

## Decisão (proposta)

1. **Ferramentas de proposta** (`propose_workout_plan`, `propose_meal_log`, `propose_recipe`): existem só no `api-agente`, não gravam nada e recebem a proposta estruturada. O schema de cada uma é derivado dos schemas dos commands que ela vai virar.
2. **O sistema valida antes de mostrar:** schema; existência de cada item referenciado (exercício, alimento, receita) por consulta ao serviço; limites do módulo dono. Valores calculados (calorias, macros) vêm do serviço, nunca do modelo. Proposta inválida volta ao modelo como erro, até 2 vezes; depois, o turno termina com uma explicação.
3. **A proposta vira uma ação pendente** (`PendingAction` do tipo proposta), guardada com os commands exatos que serão executados e um resumo (hash). O cartão mostra esse conteúdo. Vale 30 minutos; só uma ativa por conversa.
4. **Salvar é um toque na interface** (`CMD-ResolvePendingAction`), nunca uma frase. O `api-agente` executa os commands guardados, com o token do usuário e chaves de idempotência derivadas da ação pendente.
5. **Tudo ou nada, por compensação.** Os commands são executados em ordem; se um falha, os já executados são desfeitos pelos commands inversos (excluir o treino criado, excluir o registro). O resultado para a pessoa é "nada foi alterado". Se a compensação falhar, o cartão diz o que ficou salvo e a ocorrência gera alerta.
6. **Um command em lote por serviço é a evolução** quando a compensação incomodar: `CMD-LogMeal` (vários itens) e `CMD-CreateWorkoutPlan` (treinos e plano) tornariam o salvamento atômico no serviço. Não entram agora para não reabrir contratos aprovados dos módulos 02 e 03.

## Alternativas consideradas

| Alternativa | Por que não |
|---|---|
| O modelo chama os commands direto, com confirmação em cada um | Várias confirmações para uma decisão só; sem visão do conjunto; estado parcial em falha |
| Commands em lote nos serviços desde já | Muda contratos aprovados dos módulos 02 e 03; fica como evolução (item 6) |
| Guardar a proposta só no cliente | O servidor não saberia o que foi mostrado; o que é salvo poderia divergir do cartão |

## Consequências

- Um formato a mais de ação pendente e um caminho de compensação a testar (determinístico, sem modelo).
- A regra "o que a pessoa vê é o que é salvo" vale para conteúdo gerado.
- Treinos criados e depois desfeitos por compensação geram eventos de criação e de exclusão; os consumidores já tratam os dois.

## Perguntas em aberto

- Aceitar a compensação no MVP ou criar já os commands em lote? Recomendação: compensação agora; lote quando o módulo 02 ou 03 for reaberto por outro motivo.
