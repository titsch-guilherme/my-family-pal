---
id: FL-BKO-AUDIT
status: rascunho
deriva_de: [01-requisitos-funcionais/05-backoffice/capacidades/trilha-de-auditoria]
afeta: [web-admin-app]
atualizado: 2026-12-13
---

# fluxos — trilha-de-auditoria

### FL-BKO-AUDIT-01 — Investigar acessos a uma família

- Ator principal: administrador da plataforma.
- Requisitos: RF-BKO-AUDIT-002.

**Caminho feliz**
1. Abre "Trilha de auditoria" e filtra pela família e pelo período.
2. Vê os registros do mais recente para o mais antigo, com operador, canal, operação, motivo e resultado.
3. Abre um registro para ver o id de correlação e o cliente.
4. Se for pedido do titular, exporta a trilha do usuário.
