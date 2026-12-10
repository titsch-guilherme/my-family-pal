---
id: FL-INI-RESUMO
status: rascunho
deriva_de: [01-requisitos-funcionais/07-inicio/capacidades/resumo-do-dia]
afeta: [app-android, app-ios, web-app]
atualizado: 2026-12-10
---

# fluxos

### FL-INI-RESUMO-01 — Abrir o Início e seguir um cartão

- Ator principal: membro adulto.
- Requisitos: RF-INI-RESUMO-001 a RF-INI-RESUMO-005, RF-INI-RESUMO-007.
- Pré-condições: membro com sessão e família (`RF-IDF-AUTH-005`).
- Gatilho: o app abre depois do login, ou o membro toca em Início na navegação.

**Caminho feliz**
1. O app mostra a saudação e reserva o lugar dos cartões.
2. Cada cartão consulta o módulo dono (cardápio, plano de treino, convites) e aparece quando chega.
3. O membro toca num cartão (ex.: "Revisar cardápio").
4. O app abre a tela do módulo dono, no destino dono, e a navegação marca esse destino.
5. O membro resolve o item (ex.: aprova o cardápio) e volta ao Início, que já não mostra o aviso.

**Caminhos alternativos**
- A1 — no passo 2, a família é nova: aparecem os primeiros passos (`FL-INI-PASSOS-01`).
- A2 — no passo 2, um módulo não tem o que mostrar (sem cardápio, sem plano): o cartão não aparece.
- A3 — no passo 3, o membro toca em "Peça algo ao assistente…": abre o Assistente com o foco no campo.

**Erros**
- E1 — no passo 2, um módulo não responde: só esse cartão mostra erro com "Tentar de novo" (`RN-INI-RESUMO-007`).
- E2 — no passo 1, o aparelho está sem conexão: aparece o último resumo guardado, com a hora dele.

**Pós-condições**
- O Início reflete o estado atual dos módulos donos.
