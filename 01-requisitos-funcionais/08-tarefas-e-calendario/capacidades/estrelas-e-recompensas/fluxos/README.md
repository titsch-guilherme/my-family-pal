---
id: FL-TAR-ESTRELA
status: proposto
deriva_de: [01-requisitos-funcionais/08-tarefas-e-calendario/capacidades/estrelas-e-recompensas]
afeta: [app-android, app-ios, web-app, servico-tarefas-e-calendario]
atualizado: 2026-12-24
---

# fluxos

### FL-TAR-ESTRELA-01 — Ganhar estrelas

- Ator principal: membro da família
- Requisitos: RF-TAR-ESTRELA-001, RF-TAR-ESTRELA-002
- Pré-condições: um adulto deu estrelas à tarefa.
- Gatilho: a tarefa é marcada como feita.

**Caminho feliz**
1. O quadro mostra a tarefa feita e as estrelas ganhas.
2. O serviço soma as estrelas ao saldo de quem fez.

**Caminhos alternativos**
- A1 — no passo 1, a tarefa é desmarcada: as estrelas saem do saldo.

**Erros**
- E1 — no passo 1, sem conexão: a tarefa não é marcada e nenhuma estrela entra (ADR-0042).

**Pós-condições**
- O histórico tem uma linha para a ocorrência.

### FL-TAR-ESTRELA-02 — Ver e ajustar estrelas

- Ator principal: membro da família; só adulto ajusta
- Requisitos: RF-TAR-ESTRELA-003, RF-TAR-ESTRELA-006
- Pré-condições: a pessoa está numa família.
- Gatilho: abre Estrelas em Tarefas.

**Caminho feliz**
1. O app mostra o saldo e o histórico do membro.
2. Um adulto toca em "Ajustar", informa a quantidade e o motivo e salva.
3. O saldo muda e o histórico ganha uma linha.

**Caminhos alternativos**
- A1 — no passo 1, o dependente com conta vê só as próprias estrelas e não vê "Ajustar".

**Erros**
- E1 — no passo 2, sem motivo: o app indica o campo e não salva.

**Pós-condições**
- O ajuste fica com o nome de quem o fez.

### FL-TAR-ESTRELA-03 — Cadastrar uma recompensa

- Ator principal: membro adulto
- Requisitos: RF-TAR-ESTRELA-004
- Pré-condições: menos de 50 recompensas na família.
- Gatilho: toca em "Nova recompensa".

**Caminho feliz**
1. O adulto informa título, custo e para quem vale.
2. O app salva e mostra a recompensa na lista.

**Caminhos alternativos**
- A1 — no passo 1, a recompensa já existe: o adulto edita ou exclui.

**Erros**
- E1 — no passo 2, campo obrigatório vazio: o app indica o campo.

**Pós-condições**
- A recompensa aparece para os membros escolhidos.

### FL-TAR-ESTRELA-04 — Resgatar uma recompensa

- Ator principal: membro da família
- Requisitos: RF-TAR-ESTRELA-005
- Pré-condições: o saldo cobre o custo.
- Gatilho: toca em "Resgatar".

**Caminho feliz**
1. O adulto confirma para quem é o resgate.
2. O serviço confere o saldo, desconta e registra.
3. O app mostra o saldo novo.

**Caminhos alternativos**
- A1 — no passo 1, é um dependente com conta: o pedido fica aguardando, com as estrelas reservadas.
- A2 — um adulto aceita o pedido: o fluxo segue do passo 2.
- A3 — um adulto recusa: as estrelas voltam.

**Erros**
- E1 — no passo 2, o saldo mudou e não cobre mais: nada é descontado e o app mostra quantas faltam.

**Pós-condições**
- O resgate fica no histórico.
