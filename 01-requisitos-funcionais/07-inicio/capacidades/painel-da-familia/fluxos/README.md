---
id: FL-INI-PAINEL
status: proposto
deriva_de: [01-requisitos-funcionais/07-inicio/capacidades/painel-da-familia]
afeta: [app-android, app-ios, web-app]
atualizado: 2026-12-22
---

# fluxos

### FL-INI-PAINEL-01 — Acompanhar o dia da família e completar o próprio dia

- Ator principal: membro adulto.
- Requisitos: RF-INI-PAINEL-001 a RF-INI-PAINEL-012.
- Pré-condições: membro com sessão e família (`RF-IDF-AUTH-005`).
- Gatilho: o app abre depois do login, ou o membro toca em Início.

**Caminho feliz**
1. O app mostra a saudação e os widgets com o último resumo guardado neste aparelho (ADR-0042).
2. O app consulta os módulos donos e atualiza, na ordem de `RN-INI-PAINEL-002`: Resumo do dia, Diário da família, Cardápio de hoje, Treino de hoje, Dia completo, Sequência, Cardápio da semana, Semana de treinos e Objetivos.
3. O membro vê que o próprio anel no Diário da família ainda não está completo e toca nele.
4. O app abre o Diário dele em Alimentação; ele registra o jantar e volta ao Início.
5. O anel fica completo; com o treino do dia feito, o dia dele fica completo, o Início mostra "Dia completo!" e a Sequência soma um dia.

**Caminhos alternativos**
- A1 — no passo 2, a família é nova: os widgets ficam vazios e o guia por módulo aparece no alto (`FL-INI-PASSOS-01`).
- A2 — no passo 3, o membro toca no anel de outro membro: abre o diário daquele membro.
- A3 — no passo 3, o membro toca em "Voltar ao treino" no Treino de hoje: abre a sessão em andamento.
- A4 — no passo 5, a comemoração já apareceu hoje: só os widgets mudam.

**Erros**
- E1 — no passo 2, um módulo não responde: os widgets dele, mais Dia completo e Sequência, mostram erro com "Tentar de novo" (`RN-INI-RESUMO-007`, `RN-INI-PAINEL-011`).
- E2 — sem conexão: os widgets mostram os dados guardados com "Sem conexão, mostrando dados de {hora}"; a Sequência não muda até os dados chegarem.

**Pós-condições**
- O painel reflete os dados dos módulos donos; o recorde da sequência fica guardado para o membro.
