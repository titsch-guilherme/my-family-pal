---
id: FL-TAR-LEMBRETE
status: proposto
deriva_de: [01-requisitos-funcionais/08-tarefas-e-calendario/capacidades/lembretes]
afeta: [app-android, app-ios, web-app, servico-tarefas-e-calendario, servico-notificacoes]
atualizado: 2026-12-24
---

# fluxos

### FL-TAR-LEMBRETE-01 — Ligar os lembretes

- Ator principal: membro com conta
- Requisitos: RF-TAR-LEMBRETE-001
- Pré-condições: o app está num celular ou tablet.
- Gatilho: põe hora numa tarefa ou lembrete num evento pela primeira vez.

**Caminho feliz**
1. O app explica os lembretes e oferece ligar.
2. A pessoa aceita e o sistema pede a permissão.
3. O aparelho passa a receber lembretes.

**Caminhos alternativos**
- A1 — no passo 1, escolhe "Agora não": o app não pergunta de novo sozinho; dá para ligar nas preferências.

**Erros**
- E1 — no passo 2, a pessoa nega: o app mostra como ligar nos ajustes do sistema.

**Pós-condições**
- A tarefa ou o evento é salvo em qualquer caso.

### FL-TAR-LEMBRETE-02 — Receber e abrir

- Ator principal: membro com conta
- Requisitos: RF-TAR-LEMBRETE-002, RF-TAR-LEMBRETE-003, RF-TAR-LEMBRETE-004
- Pré-condições: lembretes ligados.
- Gatilho: chega a hora do lembrete.

**Caminho feliz**
1. Os aparelhos da pessoa recebem o lembrete.
2. Ela toca e o app abre o item.
3. Ela marca a tarefa ou vê o evento.

**Caminhos alternativos**
- A1 — no passo 1, a tarefa já foi feita, pulada ou mudada: o lembrete não sai.
- A2 — no passo 2, a sessão expirou: o app pede login e depois abre o item.

**Erros**
- E1 — no passo 2, o item foi excluído: o app abre o dia de hoje e avisa.

**Pós-condições**
- Nenhum outro aviso sai para a mesma ocorrência.
