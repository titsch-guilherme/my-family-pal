---
id: FL-TAR-CALENDARIO
status: proposto
deriva_de: [01-requisitos-funcionais/08-tarefas-e-calendario/capacidades/calendario-da-familia]
afeta: [app-android, app-ios, web-app, servico-tarefas-e-calendario]
atualizado: 2026-12-24
---

# fluxos

### FL-TAR-CALENDARIO-01 — Consultar o calendário

- Ator principal: membro da família
- Requisitos: RF-TAR-CALENDARIO-001, RF-TAR-CALENDARIO-004, RF-TAR-CALENDARIO-006
- Pré-condições: a pessoa está numa família.
- Gatilho: abre Calendário.

**Caminho feliz**
1. O app mostra o último modo usado, em volta de hoje.
2. A pessoa muda de período ou de modo.
3. Toca num evento e vê os detalhes.

**Caminhos alternativos**
- A1 — no passo 2, liga uma camada no filtro: os itens do outro módulo aparecem.
- A2 — no passo 3, o evento é de agenda conectada: os detalhes mostram a origem, sem editar.

**Erros**
- E1 — no passo 1, sem conexão: mostra o período já carregado, com o aviso de `RF-APP-DADOS-004`.

**Pós-condições**
- Nada muda nos dados.

### FL-TAR-CALENDARIO-02 — Criar, editar ou excluir um evento

- Ator principal: membro adulto
- Requisitos: RF-TAR-CALENDARIO-002, RF-TAR-CALENDARIO-003
- Pré-condições: há conexão.
- Gatilho: toca em adicionar ou abre um evento da família.

**Caminho feliz**
1. A pessoa preenche título, dia, hora e participantes.
2. Se quiser, define repetição e lembrete.
3. Salva, e o evento aparece no calendário.

**Caminhos alternativos**
- A1 — no passo 3, um participante já tem evento no horário: o app avisa e deixa salvar.
- A2 — no passo 3, evento que se repete: pergunta o alcance.

**Erros**
- E1 — no passo 3, o fim é antes do início: o app indica o campo e não salva.

**Pós-condições**
- Os participantes veem o evento e os lembretes ficam marcados.
