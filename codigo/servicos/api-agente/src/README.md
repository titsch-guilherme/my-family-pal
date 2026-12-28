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
| `domain/` + `application/` | Laço do agente (`turn.ts`), casos de uso (`send-message.ts`, `resolve-pending-action.ts`, conversas), instruções do modelo (`prompt.ts`), limites, avisos e partes da mensagem; dependem só de `ports/`. As confirmações estão em `domain/pending-action.ts` |
| `ports/` | LLM, ferramentas (cliente dos contratos CQRS), conversas/memória, auditoria, validação de token |
| `adapters/inbound/` | `http/` (Fastify: `/invocations`, `/ping`, streaming), `lambda/` (API Gateway REST, resposta em stream) |
| `adapters/outbound/` | `llm/` (Bedrock Converse com o Guardrails embutido, ou Claude Platform on AWS com o Guardrails chamado à parte), `tools/` (HTTP para `/api/<servico>/v1/...` com o token do usuário; lista de hosts permitidos; `catalog.generated.ts` vem de `pnpm generate:tools` e `card-lines.generated.ts` de `pnpm generate:texts`), DynamoDB `mfp-<env>-agente`, `auth/` (JWKS do Cognito) |
| `main/` | composition root (`container.ts`), as entradas de gestão do backoffice (`admin-*.ts`, com pastas `admin/` nas outras camadas), `lambda.ts` e `runtime.ts` (entradas na AWS: Lambda e container), `server.ts` e `local.ts` (só local) |
