---
id: FL-BKO-API
status: rascunho
deriva_de: [01-requisitos-funcionais/05-backoffice/capacidades/api-de-gestao]
afeta: [servico-alimentacao]
atualizado: 2026-12-13
---

# fluxos — api-de-gestao

### FL-BKO-API-01 — Corrigir dados de uma família por script

- Ator principal: operador de suporte, com um script de integração.
- Requisitos: RF-BKO-API-001 a -005, -008.

**Caminho feliz**
1. O script obtém o token do operador (FL-BKO-ACESSO-03).
2. Busca a família (`AdminSearchAccounts`) e lê os dados com o motivo do atendimento.
3. Se vai mexer em dado sensível, o operador revela antes (no frontend, pelo MCP ou por `AdminRevealSensitiveData`).
4. Envia os comandos de correção com `Idempotency-Key` e motivo.
5. Cada comando passa pelas regras do serviço dono do dado e devolve o resultado; a família vê a mudança no app.

**Alternativos**
- A1 — Regra do domínio recusa (422): o script registra e segue para o próximo item.
- A2 — 429: espera o `Retry-After` e repete com a mesma chave.
- A3 — Token vencido: renova; sessão de 8 horas vencida: novo login no navegador.
