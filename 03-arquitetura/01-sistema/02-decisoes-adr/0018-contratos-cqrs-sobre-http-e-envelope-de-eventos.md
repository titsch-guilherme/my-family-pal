---
id: ADR-0018
status: aprovado
deriva_de: [AGENTS.md, 01-requisitos-funcionais/04-assistente-ia/capacidades/catalogo-de-ferramentas, 02-requisitos-nao-funcionais/01-sistema/compatibilidade, 02-requisitos-nao-funcionais/01-sistema/manutenibilidade]
afeta: [servicos-cqrs, api-agente, app-android, app-ios, web-app, web-admin-app, codigo/contratos]
atualizado: 2026-12-07
aprovado_em: 2026-12-07   # revisão do responsável (iteração 07)
---

# ADR-0018 — Contratos CQRS: commands e queries RPC sobre HTTP, eventos em CloudEvents, JSON Schema

## Contexto

- CQRS é invariante; o assistente precisa transformar cada command/query em ferramenta (AI Native).
- Clientes nativos antigos continuam no ar; contratos precisam de versionamento explícito.
- Linha de base: API Gateway HTTP API + Lambda; eventos no EventBridge (ADR-0019).

## Decisão

1. **Commands** em `POST /api/<servico>/v<major>/commands/<CommandName>` e **queries** em `GET /api/<servico>/v<major>/queries/<QueryName>` (estilo RPC, um endpoint por operação).
2. **JSON Schema** como fonte dos contratos em `codigo/contratos/<servico>/{commands,queries,events}/`, com extensões `x-assistant.*` (exposição, confirmação, descrição para o modelo). Tipos e ferramentas do assistente são gerados a partir deles.
3. **Eventos** no envelope **CloudEvents 1.0** (dentro do `detail` do EventBridge), tipo `mfp.<servico>.<Evento>.v<major>`, com extensões de família, agregado, correlação, causalidade, ator e `traceparent`.
4. `Idempotency-Key` obrigatório em commands; `X-Correlation-Id` e `traceparent` propagados; erros em RFC 9457.
5. Versionamento: mudanças aditivas na mesma versão; quebra = nova major publicada em paralelo.

Detalhes: `03-arquitetura/01-sistema/03-cqrs-e-eventos/README.md`.

## Alternativas consideradas

| Opção | Prós | Contras |
|---|---|---|
| REST orientado a recursos | Familiar, cacheável | Mapeamento command/ferramenta indireto (`PATCH` genérico esconde intenção); pior para o catálogo do assistente |
| GraphQL (ex.: AppSync) | Um endpoint, consultas flexíveis | Queries arbitrárias dificultam autorização por família e o mapeamento para ferramentas; mais uma tecnologia |
| gRPC | Contratos fortes | Suporte ruim em navegador e API Gateway HTTP API |
| Envelope próprio para eventos | Liberdade | Reinventa o que o CloudEvents padroniza; menos ferramentas |
| OpenAPI como fonte única | Ferramentas maduras para HTTP | Não cobre eventos; JSON Schema é usado dentro do OpenAPI de qualquer forma (OpenAPI pode ser gerado) |

## Consequências

- (+) Command = ferramenta do assistente = permissão = linha de auditoria (1:1).
- (+) Intenção explícita nos logs e nas métricas por operação.
- (−) Menos aproveitamento de cache HTTP genérico (queries podem usar cache explícito se necessário).
- (−) Exige gerador de tipos/ferramentas e testes de compatibilidade de schema no CI.
- Componentes: `codigo/contratos/` vira pacote versionado e é a casa dos schemas; `04-componentes/servicos-cqrs/_contratos-compartilhados` só aponta para ele e para o catálogo (já ajustado).
