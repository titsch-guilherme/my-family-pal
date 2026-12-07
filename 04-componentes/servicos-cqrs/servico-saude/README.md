---
id: COMP-servico-saude
status: rascunho
deriva_de: [01-requisitos-funcionais/03-saude-e-exercicios, 03-arquitetura/02-por-componente/servicos-cqrs]
afeta: [api-agente]
atualizado: 2026-12-07
---

# servico-saude

Treinos, objetivos e progresso (módulo 03). Trata dados de saúde (sensíveis): ver `02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade`.

| Item | Valor |
|---|---|
| Parte de | [servicos-cqrs](../README.md) |
| Rota | `/api/health/v1/commands/<Command>` e `/api/health/v1/queries/<Query>` (prod: `https://my-family-pal.com/api/health/...`; dev: `https://dev.my-family-pal.com/api/health/...`), conforme ADR-0018 |
| RF | `01-requisitos-funcionais/03-saude-e-exercicios` |
| Código | `codigo/servicos/servicos-cqrs/servico-saude` (a criar a partir de `_template-servico`) |
| Contratos | `03-arquitetura/01-sistema/03-cqrs-e-eventos` e `codigo/contratos/` |
| Dono / status | A definir / rascunho |

Documentação local (decisões, runbook): `docs/`, a partir de [`_template-servico`](../_template-servico/docs/README.md).
