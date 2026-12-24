---
id: FL-ONB-MODULOS
status: aprovado
deriva_de: [01-requisitos-funcionais/09-onboarding/capacidades/apresentacao-dos-modulos]
afeta: [app-android, app-ios, web-app]
atualizado: 2026-12-24
---

# fluxos

### FL-ONB-MODULOS-01 — Ver a apresentação

- Ator principal: membro com conta
- Requisitos: RF-ONB-MODULOS-001, RF-ONB-MODULOS-002, RF-ONB-MODULOS-003, RF-ONB-MODULOS-004, RF-ONB-MODULOS-005, RF-ONB-MODULOS-007
- Pré-condições: a pessoa entrou, tem família e há módulo pendente no aparelho.
- Gatilho: o Início aparece pela primeira vez nesta abertura do app.

**Caminho feliz**
1. O app compara os módulos disponíveis com o registro do aparelho e monta as páginas.
2. A apresentação abre por cima do Início, e a cena da primeira página se forma.
3. A pessoa toca em "Continuar" em cada página.
4. Na última, toca em "Começar".
5. O app grava o que falta e mostra o Início.

**Caminhos alternativos**
- A1 — no passo 3, toca em "Pular": o app grava todos os pendentes como vistos e mostra o Início.
- A2 — no passo 3, volta uma página: nada muda no registro.
- A3 — no passo 1, o app abriu em outra tela ou há treino em andamento: a apresentação espera (`RN-ONB-MODULOS-002`).

**Erros**
- E1 — no passo 3, o app é fechado: na próxima abertura, continua nas páginas que faltam (`RF-ONB-REGISTRO-003`).
- E2 — no passo 5, o aparelho não consegue gravar: o Início abre do mesmo jeito, e a apresentação volta na próxima abertura.

**Pós-condições**
- O aparelho sabe a revisão vista de cada módulo.

### FL-ONB-MODULOS-02 — Rever a apresentação

- Ator principal: membro com conta
- Requisitos: RF-ONB-MODULOS-006
- Pré-condições: —
- Gatilho: na tela Sobre o app, toca em "Conhecer o app".

**Caminho feliz**
1. A apresentação abre nas boas-vindas, com todos os módulos disponíveis.
2. A pessoa percorre ou pula.
3. O app volta à tela Sobre o app.

**Caminhos alternativos**
- Nenhum.

**Erros**
- Nenhum: o conteúdo está dentro do app.

**Pós-condições**
- As revisões atuais ficam gravadas como vistas.
