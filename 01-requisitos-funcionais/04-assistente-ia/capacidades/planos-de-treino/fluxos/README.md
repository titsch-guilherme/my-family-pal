---
id: FL-IA-PLANOS
status: rascunho
deriva_de: [01-requisitos-funcionais/04-assistente-ia/capacidades/planos-de-treino]
afeta: [api-agente, app-android, app-ios, web-app]
atualizado: 2026-12-09
---

# fluxos — planos-de-treino

### FL-IA-PLANOS-01 — Pedir um plano ao assistente

- Ator principal: membro adulto ou responsável, no chat.
- Requisitos: RF-IA-PLANOS-001.

**Caminho feliz**
1. O usuário pede um plano ("monta um treino de força de 4 dias para mim").
2. O assistente lê os treinos, o histórico e o plano ativo do membro-alvo (`get_workout_plan`, `list_workouts`) e busca exercícios na biblioteca (`search_exercises`).
3. Se falta informação (equipamento, tempo por treino), pergunta uma coisa de cada vez.
4. Mostra a proposta num cartão, com o aviso de `RN-IA-PLANOS-004` e as ações "Salvar plano", "Ajustar" e "Descartar".
5. O usuário ajusta por conversa, se quiser; o cartão é refeito.
6. "Salvar plano": o assistente cria os treinos e o plano (`create_workout`, `set_workout_plan`) e mostra o plano salvo, com link para a tela de treinos.

**Alternativos**
- A1 — "Descartar": nada é salvo.
- A2 — o pedido cita dor ou lesão: o assistente não monta o plano e orienta procurar um profissional (`RN-IA-PLANOS-004`).

**Erros**
- E1 — o serviço recusa ao salvar (permissão ou validação): o assistente explica e nada fica salvo pela metade (os treinos e o plano são criados juntos ou nada é criado).
