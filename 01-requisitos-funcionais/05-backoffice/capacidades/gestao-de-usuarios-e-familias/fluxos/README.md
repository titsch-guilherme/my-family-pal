---
id: FL-BKO-USUARIO
status: rascunho
deriva_de: [01-requisitos-funcionais/05-backoffice/capacidades/gestao-de-usuarios-e-familias]
afeta: [web-admin-app, servico-identidade-familia]
atualizado: 2026-12-07
---

# fluxos — gestao-de-usuarios-e-familias

### FL-BKO-USUARIO-01 — Atender um pedido de suporte (buscar e consultar)

- Ator principal: operador de suporte.
- Requisitos: RF-BKO-USUARIO-001, -002, -003.
- Pré-condições: operador autenticado no backoffice com MFA.

**Caminho feliz**
1. Busca por e-mail, identificador ou nome da família.
2. Abre a ficha do usuário ou da família (metadados apenas).
3. Diagnostica o problema (estado da conta, convite pendente, papel).
4. Se for o caso, segue `FL-BKO-USUARIO-02` ou ações de suporte (`RF-BKO-USUARIO-006`).

**Alternativos**
- A1 — no passo 1, sem resultados: o app diz que não encontrou; nada mais é revelado.

**Erros**
- E1 — sessão do operador expirada: pede nova autenticação.

**Pós-condições**
- Busca e abertura da ficha registradas na trilha.

### FL-BKO-USUARIO-02 — Bloquear ou desbloquear usuário ou família

- Ator principal: operador de suporte.
- Requisitos: RF-BKO-USUARIO-004, -005.

**Caminho feliz**
1. Na ficha, escolhe "Bloquear".
2. Informa o motivo.
3. Confirma; o app mostra o resumo do efeito (sessões revogadas, acesso recusado).
4. O estado muda; a ação é gravada na trilha.

**Alternativos**
- A1 — "Desbloquear": confirmação simples; o acesso volta.

**Erros**
- E1 — no passo 3, tentativa de bloquear a si mesmo ou outro operador: recusa.
- E2 — falha ao revogar sessões: o app informa e permite repetir; o estado só vira Bloqueado após revogação bem-sucedida.

### FL-BKO-USUARIO-03 — Consultar a trilha de auditoria

- Ator principal: auditor, ou administrador da plataforma.
- Requisitos: RF-BKO-USUARIO-007.

**Caminho feliz**
1. Abre "Trilha de auditoria".
2. Filtra por operador, ação, alvo e período.
3. Abre um registro e vê todos os campos; nenhuma ação altera o registro.

### FL-BKO-USUARIO-04 — Executar pedido de privacidade (decidido em 2026-12-07, PQ-030)

- Ator principal: administrador da plataforma.
- Requisitos: RF-BKO-USUARIO-008.

**Caminho feliz**
1. Registra o pedido (titular, tipo, data).
2. Verifica a identidade do titular (procedimento definido em privacidade).
3. Inicia a execução com confirmação reforçada (digita o identificador do titular).
4. O sistema executa; o pedido vai a Concluído; o titular é informado pelo canal definido em privacidade.

**Erros**
- E1 — titular é o último administrador de uma família com outros adultos ativos, ou o único adulto ativo: a execução avisa o efeito sobre a família (promover outro administrador antes, ou exclusão da família) conforme `RN-IDF-AUTH-010`.
- E2 — falha parcial: o pedido fica Em execução, com o que falta listado.
