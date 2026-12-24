---
id: FL-TAR-AGENDA
status: proposto
deriva_de: [01-requisitos-funcionais/08-tarefas-e-calendario/capacidades/agendas-externas]
afeta: [app-android, app-ios, web-app, servico-tarefas-e-calendario]
atualizado: 2026-12-24
---

# fluxos

### FL-TAR-AGENDA-01 — Conectar o Google e escolher agendas

- Ator principal: membro adulto
- Requisitos: RF-TAR-AGENDA-001, RF-TAR-AGENDA-003
- Pré-condições: há conexão.
- Gatilho: em Calendário, abre "Agendas conectadas" e escolhe "Google".

**Caminho feliz**
1. O app explica o que será lido e abre a tela do Google.
2. A pessoa autoriza a leitura.
3. O app lista as agendas da conta, todas desligadas.
4. A pessoa liga as que quer e escolhe o dono e o detalhe de cada uma.
5. Os eventos aparecem no calendário da família.

**Caminhos alternativos**
- A1 — no passo 4, não liga nenhuma: a conta fica conectada e nada aparece.

**Erros**
- E1 — no passo 2, a pessoa cancela: volta para "Agendas conectadas", sem conta nova.
- E2 — no passo 2, a pessoa não dá uma das permissões: o app diz qual falta e oferece tentar de novo.

**Pós-condições**
- Só o que foi escolhido fica no app.

### FL-TAR-AGENDA-02 — Assinar por link

- Ator principal: membro adulto
- Requisitos: RF-TAR-AGENDA-002
- Pré-condições: a agenda foi publicada na origem.
- Gatilho: em "Agendas conectadas", escolhe "Link", "iCloud" ou "Outlook".

**Caminho feliz**
1. O app mostra como conseguir o link na origem escolhida.
2. A pessoa cola o link, dá um nome e escolhe o dono e o detalhe.
3. O serviço confere o link e traz os eventos.

**Caminhos alternativos**
- A1 — no passo 2, o link começa com `webcal`: o app aceita.

**Erros**
- E1 — no passo 3, o link não é de agenda, não é público ou não é permitido: o app diz o motivo e não salva.

**Pós-condições**
- A agenda se atualiza sozinha.

### FL-TAR-AGENDA-03 — Atualizar, reconectar e desconectar

- Ator principal: membro adulto que conectou
- Requisitos: RF-TAR-AGENDA-004, RF-TAR-AGENDA-005, RF-TAR-AGENDA-006
- Pré-condições: há uma agenda ligada.
- Gatilho: algo muda na agenda de fora.

**Caminho feliz**
1. O serviço percebe a mudança e atualiza o calendário da família.
2. "Agendas conectadas" mostra a hora da última atualização.

**Caminhos alternativos**
- A1 — no passo 2, a pessoa desconecta e confirma: os eventos somem e o acesso é revogado.

**Erros**
- E1 — no passo 1, o acesso foi retirado: a conta mostra "Precisa reconectar".
- E2 — no passo 1, o provedor não responde: o app mantém os eventos e tenta de novo.

**Pós-condições**
- O calendário reflete a agenda de fora ou diz desde quando não reflete.
