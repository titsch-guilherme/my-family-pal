---
id: COMP-servico-tarefas-e-calendario
status: proposto
deriva_de: [01-requisitos-funcionais/08-tarefas-e-calendario, 03-arquitetura/02-por-componente/servicos-cqrs]
afeta: [web-app, app-android, app-ios, api-agente]
atualizado: 2026-12-24
---

# servico-tarefas-e-calendario

Tarefas, rotinas, calendário, lembretes, hábitos e estrelas da família (módulo 08).

| Item | Valor |
|---|---|
| Parte de | [servicos-cqrs](../README.md) |
| Rota | `/api/planner/v1/commands/<Command>` e `/api/planner/v1/queries/<Query>` (prod: `https://my-family-pal.com/api/planner/...`; dev: `https://dev.my-family-pal.com/api/planner/...`), conforme ADR-0018 |
| RF | `01-requisitos-funcionais/08-tarefas-e-calendario` |
| Código | [`codigo/servicos/servicos-cqrs/servico-tarefas-e-calendario`](../../../codigo/servicos/servicos-cqrs/servico-tarefas-e-calendario/README.md) (`shared`, `command-side` e `query-side`, gerados de `_template-servico`) |
| Contratos | `03-arquitetura/01-sistema/03-cqrs-e-eventos` e `codigo/contratos/` |
| Dono / status | A definir / em implementação (primeira fatia: rotinas, tarefas domésticas e o quadro do dia, com 7 commands e 1 query de `codigo/contratos/planner`) |

Documentação local (decisões, runbook): `docs/`, a partir de [`_template-servico`](../_template-servico/docs/README.md).

## Qualidade, CI e ambiente local

- Região AWS: `us-east-1`. CI: `.github/workflows/ci-servicos.yml` (matriz por serviço) e `ci-contratos.yml`; template de PR: `.github/PULL_REQUEST_TEMPLATE/servicos-cqrs.md` ([ADR-0036](../../../03-arquitetura/01-sistema/02-decisoes-adr/0036-workflows-github-templates-de-pr-e-testes-locais.md)).
- Como rodar: `pnpm dev` do lado command ou query (perfil `memory`: o command-side já conhece a família de exemplo `familia-guilherme` pelo `x-dev-actor`; o query-side só recebe dados no perfil `full`, onde o projetor consome `mfp.planner.*` e `mfp.family.*`), ou o ambiente local completo ([`codigo/ambiente-local`](../../../codigo/ambiente-local/README.md), [ADR-0035](../../../03-arquitetura/01-sistema/02-decisoes-adr/0035-ambiente-local-completo.md)) para mudanças que atravessam serviços; evidência no PR conforme o template.
