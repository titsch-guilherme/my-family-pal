---
id: FL-ALI-CARDAPIO
status: rascunho
deriva_de: [01-requisitos-funcionais/02-alimentacao/capacidades/cardapio-semanal]
afeta: [app-android, app-ios, web-app, api-agente]
atualizado: 2026-12-07
---

# fluxos — cardapio-semanal

### FL-ALI-CARDAPIO-01 — Gerar o cardápio da semana

- Ator principal: membro adulto.
- Requisitos: RF-ALI-CARDAPIO-002, -003, -006, -007, -009.
- Pré-condições: o catálogo tem receitas elegíveis; idealmente, ao menos um membro com meta.
- Gatilho: toca em "Gerar cardápio" na aba Cardápio.

**Caminho feliz**
1. O app mostra a semana alvo e as opções (refeições a planejar).
2. O usuário confirma.
3. O app monta o cardápio (`RN-ALI-CARDAPIO-004` a `-007`) e o abre em **Rascunho**, com a cobertura por membro e por dia.

**Caminhos alternativos**
- A1 — no passo 1, a semana já tem cardápio: o app avisa que será substituído e pede confirmação simples (`RF-ALI-CARDAPIO-006`).
- A2 — no passo 3, a cobertura de algum membro ficou fora da faixa: o dia mostra o aviso e a sugestão (`RF-ALI-CARDAPIO-009`).
- A3 — nenhum membro tem meta: o cardápio é gerado com porções padrão e há um atalho para as metas.

**Erros**
- E1 — pré-condição: sem receitas elegíveis: o app explica e leva a "Nova receita"; nada é gerado.
- E2 — no passo 3, falha ou demora excessiva: mensagem; o cardápio anterior permanece.

**Pós-condições**
- Cardápio da semana em Rascunho.

### FL-ALI-CARDAPIO-02 — Revisar, ajustar e aprovar

- Ator principal: membro adulto.
- Requisitos: RF-ALI-CARDAPIO-001, -003, -004, -005.
- Pré-condições: cardápio em Rascunho (protótipo `Cardapio.dc.html`).

**Caminho feliz**
1. Navega pelos dias (Seg a Dom) e vê refeições, porções e "Metas atendidas no dia".
2. Em uma refeição, escolhe outra receita; o app recalcula porções e cobertura.
3. Satisfeito, toca em "Aprovar cardápio da semana"; o estado vai para Aprovado.

**Caminhos alternativos**
- A1 — no passo 2, altera a porção de um membro: marcada como manual; cobertura recalculada.
- A2 — no passo 2, escolhe receita de categoria incompatível: aviso e confirmação.
- A3 — o cardápio já é Aprovado: os ajustes valem e são registrados.

**Erros**
- E1 — no passo 3, falha de rede: o estado não muda; mensagem.

**Pós-condições**
- Cardápio aprovado, visível a todos os membros.

### FL-ALI-CARDAPIO-03 — Gerar pelo assistente (removido)

Removido em 2026-12-12 (revisão r02 do módulo 02): o fluxo dependia do assistente e do provedor de LLM, adiados (ADR-0024, `ADI-001`). Volta com `BL-ALI-CARDAPIO-01`.

### FL-ALI-CARDAPIO-04 — Consultar o cardápio de hoje

- Ator principal: qualquer membro.
- Requisitos: RF-ALI-CARDAPIO-011, -001.

**Caminho feliz**
1. O usuário abre o cardápio (app) ou pergunta ao assistente.
2. Vê as refeições de hoje com receita, kcal por porção e as próprias porções.

**Alternativos**
- A1 — sem cardápio na semana: "Nenhum cardápio para esta semana" e, para adultos, atalho para gerar.
