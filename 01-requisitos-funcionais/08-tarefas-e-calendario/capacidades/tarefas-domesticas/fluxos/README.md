---
id: FL-TAR-CHORE
status: proposto
deriva_de: [01-requisitos-funcionais/08-tarefas-e-calendario/capacidades/tarefas-domesticas]
afeta: [app-android, app-ios, web-app, servico-tarefas-e-calendario]
atualizado: 2026-12-24
---

# fluxos

### FL-TAR-CHORE-01 — Criar uma tarefa doméstica

- Ator principal: membro adulto
- Requisitos: RF-TAR-CHORE-001, RF-TAR-CHORE-006, RF-TAR-CHORE-007
- Pré-condições: há conexão.
- Gatilho: em Tarefas, toca em adicionar e escolhe "Tarefa doméstica".

**Caminho feliz**
1. A pessoa escreve o título e escolhe o ícone.
2. Escolhe a quem cabe: um membro, vários, revezamento ou livre.
3. Define a data e, se quiser, a hora e a repetição.
4. Salva, e a tarefa aparece no quadro.

**Caminhos alternativos**
- A1 — no passo 3, fica sem data: a tarefa aparece em "Sem data".
- A2 — no passo 3, põe hora pela primeira vez: o app oferece ligar os lembretes (`FL-TAR-LEMBRETE-01`).
- A3 — no passo 3, escolhe repetir pela conclusão: define "logo em seguida" ou o intervalo.

**Erros**
- E1 — no passo 4, falta um campo ou o fim é antes do início: o app indica o que corrigir.

**Pós-condições**
- A primeira ocorrência existe; as próximas seguem a repetição.

### FL-TAR-CHORE-02 — Da pendência ao novo ciclo

- Ator principal: membro da família
- Requisitos: RF-TAR-CHORE-002, RF-TAR-CHORE-003, RF-TAR-CHORE-004
- Pré-condições: há uma ocorrência aberta.
- Gatilho: o dia da ocorrência termina sem ela ser feita.

**Caminho feliz**
1. No dia seguinte, a tarefa aparece em "Pendentes", com a data original.
2. A pessoa a faz e marca.
3. Ela conta no dia em que foi feita e sai das pendências.

**Caminhos alternativos**
- A1 — no passo 2, começa um novo ciclo antes: a anterior é encerrada como "Não feita" e a nova aparece por fazer.
- A2 — no passo 2, um adulto muda a data ou pula: a pendência some.
- A3 — no passo 3, a repetição é pela conclusão: a próxima é calculada a partir desse dia.

**Erros**
- E1 — no passo 2, outra pessoa já marcou: a tarefa aparece feita, com o nome de quem fez.

**Pós-condições**
- Há no máximo uma ocorrência aberta por membro.

### FL-TAR-CHORE-03 — Fazer uma tarefa livre

- Ator principal: membro da família
- Requisitos: RF-TAR-CHORE-005
- Pré-condições: há uma tarefa em "Livres".
- Gatilho: a pessoa decide fazê-la.

**Caminho feliz**
1. A pessoa toca no círculo da tarefa.
2. O app registra a pessoa como quem fez.

**Caminhos alternativos**
- A1 — no passo 1, escolhe "Pegar para mim": a tarefa passa para o grupo dela, por fazer.
- A2 — no passo 2, um adulto troca quem fez por outro membro.

**Erros**
- E1 — no passo 1, alguém já pegou ou fez: o app mostra quem.

**Pós-condições**
- Na próxima repetição ela volta a ficar livre.
