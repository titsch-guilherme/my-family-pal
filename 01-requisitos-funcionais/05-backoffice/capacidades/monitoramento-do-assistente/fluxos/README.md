---
id: FL-BKO-ASSIST
status: rascunho
deriva_de: [01-requisitos-funcionais/05-backoffice/capacidades/monitoramento-do-assistente]
afeta: [web-admin-app]
atualizado: 2026-12-07
---

# fluxos — monitoramento-do-assistente

### FL-BKO-ASSIST-01 — Acompanhar o painel

- Ator principal: operador (Suporte, Auditor ou Administrador da plataforma).
- Requisitos: RF-BKO-ASSIST-001, -003.

**Caminho feliz**
1. Abre "Assistente" > "Painel".
2. Escolhe o período e filtros (ferramenta, canal, ambiente).
3. Vê indicadores agregados e destaques (aumento de recusas, erro ou latência).

**Alternativos**
- A1 — um destaque leva à lista de recusas (para quem tem permissão, `FL-BKO-ASSIST-02`).

### FL-BKO-ASSIST-02 — Investigar ações de uma família ou usuário

- Ator principal: auditor.
- Requisitos: RF-BKO-ASSIST-002, -003, -005.
- Pré-condições: papel Auditor ou Administrador da plataforma.

**Caminho feliz**
1. Informa família ou usuário, período e o **motivo** da consulta.
2. O app lista as ações do assistente (registro minimizado).
3. Abre uma ação e vê todos os campos de `RN-IA-LIMITES-010`.
4. A consulta fica registrada na trilha dos operadores.

**Erros**
- E1 — motivo ausente: a consulta não executa.
- E2 — sem resultados: o app informa; não confirma se a família existe a quem não tem permissão (`RN-IA-LIMITES-014`).

### FL-BKO-ASSIST-03 — Revisar amostra de qualidade [sugestão BKO-P-08]

- Ator principal: auditor.
- Requisitos: RF-BKO-ASSIST-004.

**Caminho feliz**
1. Abre "Revisão por amostra".
2. O app mostra uma ação por vez (registro minimizado).
3. O auditor classifica (adequada, inadequada, suspeita) e anota.
4. Ao fim, vê o resumo; as marcações alimentam o relatório de qualidade.

**Alternativos**
- A1 — a ação é suspeita de falha de segurança: o auditor a encaminha como incidente (fora do escopo deste documento; ver `08-governanca/riscos`).
