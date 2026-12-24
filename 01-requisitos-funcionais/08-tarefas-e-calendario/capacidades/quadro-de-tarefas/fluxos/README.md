---
id: FL-TAR-QUADRO
status: proposto
deriva_de: [01-requisitos-funcionais/08-tarefas-e-calendario/capacidades/quadro-de-tarefas]
afeta: [app-android, app-ios, web-app, servico-tarefas-e-calendario]
atualizado: 2026-12-24
---

# fluxos

### FL-TAR-QUADRO-01 — Ver o dia da família

- Ator principal: membro da família
- Requisitos: RF-TAR-QUADRO-001, RF-TAR-QUADRO-002
- Pré-condições: a pessoa está numa família.
- Gatilho: abre Tarefas.

**Caminho feliz**
1. O app mostra o quadro de hoje, com as livres e um grupo por membro.
2. A pessoa percorre os grupos ou, no celular, toca no avatar de um membro.
3. A pessoa avança ou volta um dia, ou muda para a semana.
4. "Hoje" traz de volta o dia atual.

**Caminhos alternativos**
- A1 — no passo 1, sem nenhuma tarefa: o app explica os dois tipos e oferece criar.
- A2 — no passo 1, o dia vira com a tela aberta: o quadro passa sozinho para o novo dia.

**Erros**
- E1 — no passo 1, sem conexão: mostra o último quadro carregado, com o aviso de `RF-APP-DADOS-004`.

**Pós-condições**
- Nada muda nos dados.

### FL-TAR-QUADRO-02 — Marcar, desmarcar ou pular

- Ator principal: membro da família
- Requisitos: RF-TAR-QUADRO-005, RF-TAR-QUADRO-006
- Pré-condições: há conexão; a tarefa é da pessoa, está livre ou a pessoa é adulta.
- Gatilho: toca no círculo da tarefa.

**Caminho feliz**
1. A tarefa aparece como feita e o progresso sobe.
2. O serviço registra por quem conta, quem marcou e quando.
3. Os outros aparelhos mostram a mudança.

**Caminhos alternativos**
- A1 — no passo 1, a tarefa já estava feita: ela volta ao estado anterior.
- A2 — no passo 1, um adulto abre as opções e escolhe "Pular desta vez": a ocorrência sai do total.
- A3 — no passo 1, a tarefa é livre: conta para quem marcou, e o adulto pode trocar.
- A4 — no passo 1, era a última tarefa de hoje: o app comemora (`RN-TAR-QUADRO-018`).

**Erros**
- E1 — no passo 2, sem conexão ou com falha: a marca é desfeita e o app diz por quê.

**Pós-condições**
- A ocorrência está feita, por fazer ou pulada, com autor registrado.

### FL-TAR-QUADRO-03 — Editar ou excluir

- Ator principal: membro adulto
- Requisitos: RF-TAR-QUADRO-007, RF-TAR-QUADRO-008
- Pré-condições: a tarefa existe.
- Gatilho: abre a tarefa e escolhe "Editar" ou "Excluir".

**Caminho feliz**
1. A pessoa muda os campos e salva.
2. Se a tarefa se repete, o app pergunta "Só esta" ou "Esta e as próximas".
3. O quadro mostra a tarefa mudada.

**Caminhos alternativos**
- A1 — no passo 1, exclusão: o app pergunta o alcance, diz o que será perdido e pede confirmação.
- A2 — no passo 2, tarefa de vários membros: pergunta também se vale para um ou para todos.

**Erros**
- E1 — no passo 2, a tarefa foi mudada ou excluída por outra pessoa: o app avisa e mostra o estado atual.

**Pós-condições**
- O que já aconteceu continua igual, salvo em "Excluir tudo".
