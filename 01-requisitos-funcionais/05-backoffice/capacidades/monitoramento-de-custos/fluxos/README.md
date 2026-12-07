---
id: FL-BKO-CUSTO
status: proposto
deriva_de: [01-requisitos-funcionais/05-backoffice/capacidades/monitoramento-de-custos]
afeta: [web-admin-app, api-agente, infra]
atualizado: 2026-12-07
---

# fluxos — monitoramento-de-custos

### FL-BKO-CUSTO-01 — Acompanhar custos do mês

- Ator principal: administrador da plataforma.
- Requisitos: RF-BKO-CUSTO-001 a -003.

**Caminho feliz**
1. Abre o dashboard de custos.
2. Escolhe o ambiente e o mês.
3. Vê custo por componente, custo de LLM por família com meta e teto, e a proporção do orçamento.

**Erros**
- E1 — dados do dia ainda não disponíveis: o dashboard mostra a data da última atualização.
