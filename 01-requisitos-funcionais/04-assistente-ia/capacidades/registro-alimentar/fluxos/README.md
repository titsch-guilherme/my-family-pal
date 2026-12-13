---
id: FL-IA-REGISTRO
status: rascunho
deriva_de: [01-requisitos-funcionais/04-assistente-ia/capacidades/registro-alimentar]
afeta: [api-agente, app-android, app-ios, web-app]
atualizado: 2026-12-13
---

# fluxos — registro-alimentar

### FL-IA-REGISTRO-01 — Registrar pelo chat

- Ator principal: membro (ou responsável, para o dependente).
- Requisitos: RF-IA-REGISTRO-001.

**Caminho feliz**
1. A pessoa descreve o que comeu.
2. O assistente identifica membro, dia e refeição (`RN-IA-REGISTRO-003`, `-005`).
3. Separa os itens e busca cada um no catálogo; pergunta só o que for ambíguo.
4. Entrega a proposta (`propose_meal_log`); o sistema calcula os valores pelo catálogo e mostra o cartão com itens, quantidades, kcal, total, avisos e os botões "Registrar", "Ajustar" e "Descartar".
5. Com "Registrar", o sistema registra todos os itens de uma vez e o cartão mostra o atalho para o diário.

**Alternativos**
- A1: "comi o planejado": `log_planned_meal` (passos 3 e 4 dispensados).
- A2: item não encontrado: calorias rápidas ou deixar de fora (`RN-IA-REGISTRO-001`).
- A3: a proposta expira (30 minutos ou outro pedido): nada é registrado; o cartão oferece "Pedir de novo".
