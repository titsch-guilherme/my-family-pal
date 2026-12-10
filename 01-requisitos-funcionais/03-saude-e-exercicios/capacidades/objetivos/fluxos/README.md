---
id: FL-SAU-OBJETIVO
status: rascunho
deriva_de: [01-requisitos-funcionais/03-saude-e-exercicios/capacidades/objetivos]
afeta: [app-android, app-ios, web-app]
atualizado: 2026-12-07
---

# fluxos — objetivos

### FL-SAU-OBJETIVO-01 — Acompanhar um objetivo

- Ator principal: membro (o dono; ou responsável pelo dependente).
- Requisitos: RF-SAU-OBJETIVO-001, -003.
- Pré-condições: aba Saúde, segmento "Objetivos" (protótipo `Objetivo.dc.html`).

**Caminho feliz**
1. O app mostra o seletor de objetivos (chips) e o cartão do objetivo escolhido: título, valor atual, alvo, % concluído, quanto falta.
2. O usuário vê o gráfico do histórico.
3. Troca de objetivo pelo seletor.

**Caminhos alternativos**
- A1 — sem objetivos: estado vazio com "Novo objetivo".
- A2 — alvo atingido: o cartão mostra o aviso e "Concluir objetivo".

### FL-SAU-OBJETIVO-02 — Criar objetivo

- Ator principal: dono, ou responsável.
- Requisitos: RF-SAU-OBJETIVO-002, -007.

**Caminho feliz**
1. Toca em "Novo objetivo" e escolhe o tipo (peso, medida corporal, desempenho); em medida corporal, escolhe a medida na lista do catálogo `ART-MEDIDAS`, agrupada em composição, circunferências e dobras.
2. Informa nome/unidade (quando "medida" ou "outro"), valor atual, alvo e prazo opcional.
3. O app mostra o título sugerido e a direção deduzida.
4. Toca em "Salvar"; o objetivo é criado como Ativo e o valor atual vira o primeiro registro.

**Erros**
- E1 — no passo 4, validação (`RN-SAU-OBJETIVO-002`, `-003`): campo destacado.
- E2 — falha de rede: dados preservados.

### FL-SAU-OBJETIVO-03 — Concluir, arquivar, reativar ou excluir

- Ator principal: dono, ou responsável.
- Requisitos: RF-SAU-OBJETIVO-005, -006.

**Caminho feliz (concluir)**
1. Após o aviso de alvo atingido (ou pelo menu do objetivo), toca em "Concluir objetivo".
2. O objetivo passa a Concluído e sai da lista principal.

**Alternativos**
- A1 — "Arquivar" e "Reativar": mudam o estado sem confirmação.
- A2 — "Excluir": com apenas o registro inicial, confirmação simples; com mais registros, o app informa o total, oferece "Arquivar" e exige confirmação reforçada.
