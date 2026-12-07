---
id: CODIGO-SERVICOS-SERVICOS-CQRS-SERVICO-ALIMENTACAO
status: rascunho
deriva_de: [04-componentes/servicos-cqrs/servico-alimentacao, ADR-0030]
afeta: [servico-alimentacao]
atualizado: 2026-12-07
---

# servico-alimentacao

Código do serviço (vazio por enquanto). Copie a estrutura de `../_template-servico` (`command-side/` e `query-side/`, cada um com `src/` e `tests/`) ao iniciar a implementação. Ficha: [`04-componentes/servicos-cqrs/servico-alimentacao`](../../../../04-componentes/servicos-cqrs/servico-alimentacao/README.md).

| Item | Valor |
|---|---|
| Linguagem/runtime | TypeScript em Node.js LTS, arm64 (ADR-0016, proposto) |
| Compute | Uma função Lambda para `command-side` e outra para `query-side`, mais projetores (ADR-0006, proposto) |
| Rotas | `/api/nutrition/v1/commands/<Command>` e `/api/nutrition/v1/queries/<Query>` (ADR-0018) |
| Schemas | `codigo/contratos/nutrition/` |
| Requisitos | `01-requisitos-funcionais/02-alimentacao` |
