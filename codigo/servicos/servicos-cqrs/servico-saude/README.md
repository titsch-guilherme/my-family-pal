---
id: CODIGO-SERVICOS-SERVICOS-CQRS-SERVICO-SAUDE
status: proposto
deriva_de: [04-componentes/servicos-cqrs/servico-saude, ADR-0030, ADR-0033]
afeta: [servico-saude]
atualizado: 2026-12-12
---

# servico-saude

Código do serviço: biblioteca de exercícios, treinos e planos, sessões guiadas, objetivos, progresso e avaliação corporal de `03-saude-e-exercicios` (lado de escrita em [`command-side`](command-side/README.md), leitura e projetor em [`query-side`](query-side/README.md)). Gerado com `node scripts/new-service.ts servico-saude health` (a partir de `codigo/servicos/servicos-cqrs`). Testes por cenário: `pnpm --filter "@mfp/servico-saude-*" run "/^(typecheck|test)$/"` (a partir de `codigo/`); cada teste cita `[RF-SAU-...] Cnn`. No ambiente local o serviço está em `ambiente-local/config/services.json` (portas `4130`/`4131`; no perfil `full` o projetor consome `mfp.health.*` e `mfp.family.*`). Estrutura, regras e comandos: [`../_template-servico`](../_template-servico/README.md). Ficha: [`04-componentes/servicos-cqrs/servico-saude`](../../../../04-componentes/servicos-cqrs/servico-saude/README.md).

| Item | Valor |
|---|---|
| Linguagem/runtime | TypeScript em Node 26.14.0, Fastify 5.12.8, hexagonal, arm64 ([ADR-0033](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0033-microsservicos-fastify-hexagonal.md), proposto) |
| Compute | Uma função Lambda para `command-side` e outra para `query-side`, mais projetores SQS (ADR-0006, proposto); entrada `main/lambda.ts` via `@fastify/aws-lambda` |
| Rotas | `/api/health/v1/commands/<Command>` e `/api/health/v1/queries/<Query>` (ADR-0018) |
| Schemas | `codigo/contratos/health/` |
| Requisitos | `01-requisitos-funcionais/03-saude-e-exercicios` |
