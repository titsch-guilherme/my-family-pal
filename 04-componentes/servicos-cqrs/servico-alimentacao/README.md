---
id: COMP-servico-alimentacao
status: rascunho
deriva_de: [01-requisitos-funcionais/02-alimentacao, 03-arquitetura/02-por-componente/servicos-cqrs]
afeta: [api-agente]
atualizado: 2026-12-07
---

# servico-alimentacao

Alimentos, receitas, macros e cardápio (módulo 02).

| Item | Valor |
|---|---|
| Parte de | [servicos-cqrs](../README.md) |
| Rota | `/api/nutrition/v1/commands/<Command>` e `/api/nutrition/v1/queries/<Query>` (prod: `https://my-family-pal.com/api/nutrition/...`; dev: `https://dev.my-family-pal.com/api/nutrition/...`), conforme ADR-0018 |
| RF | `01-requisitos-funcionais/02-alimentacao` |
| Código | `codigo/servicos/servicos-cqrs/servico-alimentacao` (a criar a partir de `_template-servico`) |
| Contratos | `03-arquitetura/01-sistema/03-cqrs-e-eventos` e `codigo/contratos/` |
| Dono / status | A definir / rascunho |

Documentação local (decisões, runbook): `docs/`, a partir de [`_template-servico`](../_template-servico/docs/README.md).
