---
id: FL-SAU-PROGRESSO
status: rascunho
deriva_de: [01-requisitos-funcionais/03-saude-e-exercicios/capacidades/progresso]
afeta: [app-android, app-ios, web-app]
atualizado: 2026-12-07
---

# fluxos — progresso

### FL-SAU-PROGRESSO-01 — Registrar progresso

- Ator principal: dono do objetivo, responsável, ou dependente com conta (o próprio).
- Requisitos: RF-SAU-PROGRESSO-001, -006.
- Pré-condições: existe um objetivo ativo do membro-alvo; usuário na tela do objetivo (protótipo `Objetivo.dc.html`).

**Caminho feliz**
1. Na seção "Registrar progresso", vê o campo "Valor (kg)" e "Data" (hoje por padrão).
2. Informa o valor e toca em "Salvar registro".
3. O app valida (`RN-SAU-PROGRESSO-001`, `-003`), salva e atualiza o cartão (valor atual, % concluído, faltam) e o gráfico.

**Caminhos alternativos**
- A1 — no passo 1, altera a data para um dia anterior.
- A2 — no passo 3, o alvo foi atingido: o app avisa e oferece "Concluir objetivo".
- A3 — o usuário não tem objetivo compatível: segue `FL-SAU-PROGRESSO-03`.

**Erros**
- E1 — no passo 3, validação: campo destacado; nada é salvo.
- E2 — falha de rede: valor preservado.

**Pós-condições**
- Novo registro no histórico; valor atual atualizado.

### FL-SAU-PROGRESSO-02 — Corrigir ou excluir um registro

- Ator principal: dono do objetivo, ou responsável.
- Requisitos: RF-SAU-PROGRESSO-003, -004.

**Caminho feliz**
1. Abre o histórico do objetivo e escolhe um registro.
2. "Editar": altera valor, data ou nota e salva; "Excluir": confirmação simples.
3. O app recalcula valor atual, % e gráfico.

**Erros**
- E1 — tentativa de excluir o registro inicial: recusa com orientação (`RN-SAU-PROGRESSO-007`).

### FL-SAU-PROGRESSO-03 — Registrar sem objetivo cadastrado [sugestão SAU-P-07]

- Ator principal: membro, em geral pelo assistente.
- Requisitos: RF-SAU-PROGRESSO-005.

**Caminho feliz**
1. O usuário informa "pesei 77,4 kg" (tela ou assistente).
2. Não há objetivo de peso: o app oferece "Criar objetivo de peso".
3. O usuário informa o alvo (o valor informado vira o valor atual) e confirma; o objetivo é criado (`FL-SAU-OBJETIVO-02`).

**Alternativos**
- A1 — o usuário recusa: nada é salvo.
- A2 — há mais de um objetivo compatível: pergunta em qual registrar.
