---
id: FL-IDF-FAMILIA
status: rascunho
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia/capacidades/gestao-de-familia]
afeta: [app-android, app-ios, web-app]
atualizado: 2026-12-07
---

# fluxos — gestao-de-familia

### FL-IDF-FAMILIA-01 — Criar a primeira família (decidido em 2026-12-07, PQ-022)

- Ator principal: usuário sem família.
- Requisitos: RF-IDF-FAMILIA-001.
- Pré-condições: sessão válida; usuário sem família; não veio de convite.

**Caminho feliz**
1. O app mostra "Criar sua família" com o nome sugerido.
2. O usuário mantém ou edita o nome e toca em "Criar família".
3. O app cria a família com o usuário como administrador ativo.
4. O app mostra o Início com a sugestão "Adicionar membros".

**Caminhos alternativos**
- A1 — no passo 1, o usuário tem um convite: abre o link e segue `FL-IDF-CONVITE-03`.
- A2 — no passo 1, o usuário sai da conta: `FL-IDF-AUTH-04`.

**Erros**
- E1 — no passo 3, falha de rede: mensagem e opção de tentar de novo; nada é criado.

### FL-IDF-FAMILIA-02 — Promover ou rebaixar administrador (decidido em 2026-12-07, PQ-024)

- Ator principal: administrador.
- Requisitos: RF-IDF-FAMILIA-004, -005.

**Caminho feliz**
1. Na tela Família, o administrador abre o perfil de um adulto ativo.
2. Escolhe "Tornar administrador" (ou "Remover papel de administrador").
3. O app pede confirmação simples.
4. O papel é alterado e a lista é atualizada.

**Erros**
- E1 — no passo 4, a mudança deixaria a família sem administrador: o app recusa e explica.

### FL-IDF-FAMILIA-03 — Remover membro

- Ator principal: administrador; no caso de dependente, qualquer adulto ativo (responsável, revisto em 2026-12-13, DIV-015).
- Requisitos: RF-IDF-FAMILIA-006, -007.

**Caminho feliz**
1. O administrador abre o perfil do membro e escolhe "Remover da família".
2. O app mostra confirmação reforçada com o impacto (perda de acesso; destino dos dados; irreversível para dependente).
3. O administrador confirma.
4. O membro sai da lista; o acesso dele termina na próxima requisição; o evento é registrado.

**Caminhos alternativos**
- A1 — no passo 1, o membro é pendente: a ação é "Cancelar convite" (`FL-IDF-CONVITE-04`).
- A2 — no passo 3, o administrador cancela: nada muda.

**Erros**
- E1 — no passo 4, a remoção deixaria a família sem administrador: recusada com explicação.

### FL-IDF-FAMILIA-04 — Sair da família

- Ator principal: adulto ativo.
- Requisitos: RF-IDF-FAMILIA-008, RF-IDF-CONVITE-013.

**Caminho feliz (membro comum)**
1. O usuário abre o próprio perfil e escolhe "Sair da família".
2. O app mostra confirmação reforçada (perde o acesso; destino dos dados pessoais).
3. O usuário confirma.
4. O usuário deixa a família; o app mostra "Criar sua família".

**Caminhos alternativos**
- A1 — no passo 1, é o último administrador e há outros adultos ativos: o app bloqueia e oferece ir à lista para promover alguém.
- A2 — no passo 1, é o único adulto ativo: a confirmação do passo 2 informa que a família será excluída por completo; ao confirmar, a família é excluída.
- A3 — fluxo iniciado no aceite de outro convite (`FL-IDF-CONVITE-03`, A3): após o passo 4, o aceite do novo convite continua.

**Pós-condições**
- O usuário não participa de família; os dados seguem `RN-IDF-FAMILIA-011`.
