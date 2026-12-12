---
id: FL-ALI-RESTRICAO
status: rascunho
deriva_de: [01-requisitos-funcionais/02-alimentacao/capacidades/preferencias-e-restricoes]
afeta: [app-android, app-ios, web-app]
atualizado: 2026-12-12
---

# fluxos — preferencias-e-restricoes

Dado sensível: `02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade`. As telas ainda não foram desenhadas no design system.

### FL-ALI-RESTRICAO-01 — Definir dieta e alergias

- Ator principal: membro adulto (ou responsável, para o dependente).
- Requisitos: RF-ALI-RESTRICAO-001 a -003.

**Caminho feliz**
1. Abre o perfil do membro (Família) ou Alimentação → Metas → "Dieta e alergias".
2. Na primeira vez, o app mostra o aviso de saúde.
3. O app mostra a seção "Dieta" (escolha única, com "Sem restrição de dieta") e a seção "Alergias e intolerâncias" (liga e desliga), na ordem do catálogo.
4. Muda o que precisa; "Salvar" só fica ativo quando algo mudou.
5. Toca em "Salvar"; as restrições valem a partir de agora para avisos e para o próximo cardápio gerado.

**Alternativos**
- A1 — Cardápio em rascunho da semana: o app avisa que o rascunho foi gerado antes da mudança e oferece "Gerar de novo" (`RF-ALI-CARDAPIO-006`).
