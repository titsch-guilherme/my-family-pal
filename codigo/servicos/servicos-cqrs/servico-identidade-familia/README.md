---
id: CODIGO-SERVICOS-SERVICOS-CQRS-SERVICO-IDENTIDADE-FAMILIA
status: rascunho
deriva_de: [04-componentes/servicos-cqrs/servico-identidade-familia, ADR-0030]
afeta: [servico-identidade-familia]
atualizado: 2026-12-07
---

# servico-identidade-familia

Código do serviço (vazio por enquanto). Copie a estrutura de `../_template-servico` (`command-side/` e `query-side/`, cada um com `src/` e `tests/`) ao iniciar a implementação. Ficha: [`04-componentes/servicos-cqrs/servico-identidade-familia`](../../../../04-componentes/servicos-cqrs/servico-identidade-familia/README.md).

| Item | Valor |
|---|---|
| Linguagem/runtime | TypeScript em Node.js LTS, arm64 (ADR-0016, proposto) |
| Compute | Uma função Lambda para `command-side` e outra para `query-side`, mais projetores (ADR-0006, proposto) |
| Rotas | `/api/family/v1/commands/<Command>` e `/api/family/v1/queries/<Query>` (ADR-0018) |
| Schemas | `codigo/contratos/family/` |
| Requisitos | `01-requisitos-funcionais/01-identidade-e-familia` |
