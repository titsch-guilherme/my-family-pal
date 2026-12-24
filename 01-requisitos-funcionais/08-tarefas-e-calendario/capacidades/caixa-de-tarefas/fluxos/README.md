---
id: FL-TAR-MODELO
status: proposto
deriva_de: [01-requisitos-funcionais/08-tarefas-e-calendario/capacidades/caixa-de-tarefas]
afeta: [app-android, app-ios, web-app, servico-tarefas-e-calendario]
atualizado: 2026-12-24
---

# fluxos

### FL-TAR-MODELO-01 — Guardar e usar um modelo

- Ator principal: membro adulto
- Requisitos: RF-TAR-MODELO-001, RF-TAR-MODELO-002
- Pré-condições: há conexão.
- Gatilho: a pessoa está criando uma tarefa ou abre a caixa de tarefas.

**Caminho feliz**
1. A pessoa cria uma tarefa e liga "Guardar na caixa de tarefas".
2. Outro dia, abre a caixa e escolhe o modelo.
3. O formulário abre preenchido; ela escolhe os membros e a data.
4. Salva, e a tarefa aparece no quadro.

**Caminhos alternativos**
- A1 — no passo 1, já existe um modelo com esse título: o app pergunta se substitui.
- A2 — no passo 2, a caixa está vazia: o app explica como guardar.

**Erros**
- E1 — no passo 1, a caixa tem 100 modelos: a tarefa é criada e o app avisa que o modelo não coube.

**Pós-condições**
- O modelo continua na caixa.
