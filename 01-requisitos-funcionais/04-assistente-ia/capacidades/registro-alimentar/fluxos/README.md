---
id: FL-IA-REGISTRO
status: rascunho
deriva_de: [01-requisitos-funcionais/04-assistente-ia/capacidades/registro-alimentar]
afeta: [api-agente, app-android, app-ios, web-app]
atualizado: 2026-12-12
---

# fluxos — registro-alimentar

### FL-IA-REGISTRO-01 — Registrar pelo chat

- Ator principal: membro (ou responsável, para o dependente).
- Requisitos: RF-IA-REGISTRO-001.

**Caminho feliz**
1. A pessoa descreve o que comeu.
2. O assistente identifica membro, dia e refeição (`RN-IA-REGISTRO-003`, `-005`).
3. Separa os itens e busca cada um no catálogo; pergunta só o que for ambíguo.
4. Mostra o cartão com itens, quantidades, kcal, total, avisos e os botões "Registrar", "Ajustar" e "Cancelar".
5. Com "Registrar", chama `log_food` para cada item e responde com o total do dia e o restante da meta.

**Alternativos**
- A1 — "comi o planejado": `log_planned_meal` (passo 3 dispensado).
- A2 — item não encontrado: calorias rápidas ou deixar de fora (`RN-IA-REGISTRO-001`).
- A3 — confirmação expira (5 min): nada é registrado; o assistente oferece mostrar o cartão de novo.
