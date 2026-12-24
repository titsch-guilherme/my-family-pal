---
id: FL-TAR-HABITO
status: proposto
deriva_de: [01-requisitos-funcionais/08-tarefas-e-calendario/capacidades/habitos-e-cronometro]
afeta: [app-android, app-ios, web-app, servico-tarefas-e-calendario]
atualizado: 2026-12-24
---

# fluxos

### FL-TAR-HABITO-01 — Acompanhar um hábito

- Ator principal: membro da família
- Requisitos: RF-TAR-HABITO-001, RF-TAR-HABITO-002
- Pré-condições: existe uma rotina.
- Gatilho: abre a rotina e toca em "Histórico".

**Caminho feliz**
1. O app mostra o mês, a sequência atual e o recorde.
2. A pessoa volta a meses anteriores.

**Caminhos alternativos**
- A1 — no passo 1, rotina criada hoje: o app mostra o mês vazio e "Começa hoje".

**Erros**
- E1 — no passo 1, sem conexão: mostra o último histórico carregado, com o aviso de `RF-APP-DADOS-004`.

**Pós-condições**
- Nada muda nos dados.

### FL-TAR-HABITO-02 — Fazer uma tarefa com cronômetro

- Ator principal: membro da família
- Requisitos: RF-TAR-HABITO-003, RF-TAR-HABITO-004
- Pré-condições: a pessoa pode marcar a tarefa.
- Gatilho: toca no cronômetro da tarefa.

**Caminho feliz**
1. A contagem começa a partir da duração.
2. O tempo acaba e o app avisa.
3. A pessoa toca em "Marcar como feita".

**Caminhos alternativos**
- A1 — no passo 1, a tarefa não tem duração: o cronômetro conta para a frente.
- A2 — no passo 1, a pessoa pausa, retoma ou para.
- A3 — no passo 3, a pessoa fecha o aviso: a tarefa continua por fazer.

**Erros**
- E1 — no passo 3, sem conexão: a tarefa não é marcada e o app explica (ADR-0042).

**Pós-condições**
- O tempo gasto não é guardado.
