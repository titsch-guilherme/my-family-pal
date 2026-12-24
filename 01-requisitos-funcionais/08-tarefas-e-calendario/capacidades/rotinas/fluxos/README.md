---
id: FL-TAR-ROTINA
status: proposto
deriva_de: [01-requisitos-funcionais/08-tarefas-e-calendario/capacidades/rotinas]
afeta: [app-android, app-ios, web-app, servico-tarefas-e-calendario]
atualizado: 2026-12-24
---

# fluxos

### FL-TAR-ROTINA-01 — Criar uma rotina

- Ator principal: membro adulto
- Requisitos: RF-TAR-ROTINA-001, RF-TAR-ROTINA-003
- Pré-condições: há conexão.
- Gatilho: em Tarefas, toca em adicionar e escolhe "Rotina".

**Caminho feliz**
1. A pessoa escreve o título e escolhe o ícone.
2. Escolhe um ou mais membros.
3. Define a repetição e a parte do dia.
4. Salva, e a rotina aparece no quadro.

**Caminhos alternativos**
- A1 — no passo 1, escolhe um modelo da caixa: o formulário abre preenchido.
- A2 — no passo 4, liga "Guardar na caixa de tarefas": cria também o modelo.

**Erros**
- E1 — no passo 4, falta um campo: o app indica qual e não salva.

**Pós-condições**
- A rotina aparece em cada dia previsto, a partir do início.

### FL-TAR-ROTINA-02 — O dia de uma rotina

- Ator principal: membro da família
- Requisitos: RF-TAR-ROTINA-002
- Pré-condições: a rotina está prevista para hoje.
- Gatilho: o dia começa.

**Caminho feliz**
1. A rotina aparece por fazer, na parte do dia dela.
2. A pessoa marca como feita até o fim do dia.

**Caminhos alternativos**
- A1 — no passo 2, um adulto pula a rotina: ela sai do total do dia.
- A2 — no passo 2, ninguém marca: o dia termina e a rotina passa em branco, sem aviso.

**Erros**
- E1 — no passo 2, sem conexão: a marca não é feita e o app avisa.

**Pós-condições**
- Na próxima repetição ela volta por fazer, sem nada acumulado.
