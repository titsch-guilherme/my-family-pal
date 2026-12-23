---
id: CODIGO-SERVICOS-API-AGENTE-SRC
status: proposto
deriva_de: [04-componentes/api-agente, 03-arquitetura/02-por-componente/api-agente, ADR-0030, ADR-0033]
afeta: [api-agente]
atualizado: 2026-12-23
---

# src

Código do `api-agente`: hexagonal, em torno de um servidor Fastify (porta 8080, `/invocations`, `/ping` e `/v1/...`). As pastas sem código nascem com o primeiro RF que precisa delas. Mapeamento das pastas de módulo da [arquitetura](../../../../03-arquitetura/02-por-componente/api-agente/README.md) para as camadas ([`09-modulos-e-camadas`](../../../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md)):

| Camada | Pastas |
|---|---|
| `domain/` + `application/` | `policy/`, `confirmations/`, `quotas/`, `context/`, laço do agente e casos de uso (enviar mensagem, confirmar ação); dependem só de `ports/` |
| `ports/` | LLM, ferramentas (cliente dos contratos CQRS), conversas/memória, auditoria, validação de token |
| `adapters/inbound/` | `http/` (Fastify: `/invocations`, `/ping`, streaming) |
| `adapters/outbound/` | `llm/` (Bedrock Converse + Guardrails), `tools/` (HTTP para `/api/<servico>/v1/...` com o token do usuário; lista de hosts permitidos), DynamoDB `mfp-<env>-agente`, `auth/` (JWKS do Cognito) |
| `main/` | composition root (`container.ts`), `runtime.ts` (entrada na AWS), `server.ts` e `local.ts` (só local) |
