---
id: FL-ONB-REGISTRO
status: proposto
deriva_de: [01-requisitos-funcionais/09-onboarding/capacidades/registro-no-aparelho]
afeta: [app-android, app-ios, web-app]
atualizado: 2026-12-24
---

# fluxos

### FL-ONB-REGISTRO-01 — Decidir o que mostrar e gravar

- Ator principal: app
- Requisitos: RF-ONB-REGISTRO-001, RF-ONB-REGISTRO-002, RF-ONB-REGISTRO-003
- Pré-condições: —
- Gatilho: o Início aparece pela primeira vez nesta abertura.

**Caminho feliz**
1. O app lê o registro.
2. Para cada módulo disponível, compara a revisão atual com a gravada.
3. Mostra as páginas pendentes.
4. A cada página deixada para trás, grava a revisão daquele módulo.

**Caminhos alternativos**
- A1 — no passo 1, não há registro (instalação nova, reinstalação, outro canal): tudo está pendente, com boas-vindas.
- A2 — no passo 3, a pessoa pula: grava todos os pendentes de uma vez.

**Erros**
- E1 — no passo 4, a gravação falha: o app segue sem aviso e lembra só até ser fechado.

**Pós-condições**
- O registro tem a maior revisão vista de cada módulo.
