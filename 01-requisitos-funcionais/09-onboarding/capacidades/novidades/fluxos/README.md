---
id: FL-ONB-NOVIDADE
status: proposto
deriva_de: [01-requisitos-funcionais/09-onboarding/capacidades/novidades]
afeta: [app-android, app-ios, web-app]
atualizado: 2026-12-24
---

# fluxos

### FL-ONB-NOVIDADE-01 — Abrir o app depois de atualizar

- Ator principal: membro com conta
- Requisitos: RF-ONB-NOVIDADE-001, RF-ONB-NOVIDADE-002, RF-ONB-NOVIDADE-003
- Pré-condições: o aparelho já tem registro.
- Gatilho: o Início aparece pela primeira vez depois da atualização ou da liberação de um módulo.

**Caminho feliz**
1. O app compara a revisão de cada módulo disponível com a do registro.
2. Mostra uma página para cada módulo pendente, sem boas-vindas.
3. A pessoa lê e toca em "Entendi" na última.
4. O app grava as revisões atuais e mostra o Início.

**Caminhos alternativos**
- A1 — no passo 1, nada está pendente: o Início aparece direto.
- A2 — no passo 2, a pessoa pula: tudo o que estava pendente fica como visto.

**Erros**
- E1 — no passo 1, o registro está ilegível: conta como aparelho sem registro, e a apresentação inteira aparece.

**Pós-condições**
- Nenhum módulo disponível está pendente.
