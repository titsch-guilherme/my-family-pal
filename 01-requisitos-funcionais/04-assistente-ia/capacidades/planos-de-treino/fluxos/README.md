---
id: FL-IA-PLANOS
status: rascunho
deriva_de: [01-requisitos-funcionais/04-assistente-ia/capacidades/planos-de-treino]
afeta: [api-agente, app-android, app-ios, web-app]
atualizado: 2026-12-13
---

# fluxos — planos-de-treino

### FL-IA-PLANOS-01 — Pedir um plano ao assistente

- Ator principal: membro adulto ou responsável, no chat.
- Requisitos: RF-IA-PLANOS-001.

**Caminho feliz**
1. O usuário pede um plano ("monta um treino de força de 4 dias para mim").
2. O assistente lê os treinos, o histórico e o plano ativo do membro-alvo (`get_workout_plan`, `list_workouts`) e busca exercícios na biblioteca (`search_exercises`).
3. Se falta informação (equipamento, tempo por treino), pergunta uma coisa de cada vez.
4. O assistente monta a proposta (`propose_workout_plan`); o sistema valida e mostra o cartão, com o aviso de `RN-IA-PLANOS-004` e as ações "Salvar plano", "Ajustar" e "Descartar".
5. O usuário ajusta por conversa, se quiser; uma proposta nova substitui a anterior.
6. "Salvar plano": o sistema cria os treinos e o plano de uma vez e mostra o plano salvo, com o atalho para a tela de treinos.

**Alternativos**
- A1: "Descartar": nada é salvo.
- A2: o pedido cita dor ou lesão: o assistente não monta o plano e orienta procurar um profissional (`RN-IA-PLANOS-004`).
- A3: a proposta expira (30 minutos ou outro pedido): o cartão perde os botões e oferece "Pedir de novo".

**Erros**
- E1: o serviço recusa ao salvar (permissão ou validação): nada fica salvo; o assistente explica.
- E2: o modelo devolve uma proposta inválida duas vezes: o assistente diz que não conseguiu montar e sugere simplificar o pedido.
