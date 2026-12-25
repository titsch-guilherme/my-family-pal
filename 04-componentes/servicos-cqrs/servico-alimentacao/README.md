---
id: COMP-servico-alimentacao
status: aprovado
deriva_de: [01-requisitos-funcionais/02-alimentacao, 03-arquitetura/02-por-componente/servicos-cqrs]
afeta: [api-agente]
atualizado: 2026-12-07
aprovado_em: 2026-12-07   # revisão do responsável (iteração 07)
---

# servico-alimentacao

Alimentos, receitas, macros e cardápio (módulo 02).

| Item | Valor |
|---|---|
| Parte de | [servicos-cqrs](../README.md) |
| Rota | `/api/nutrition/v1/commands/<Command>` e `/api/nutrition/v1/queries/<Query>` (prod: `https://my-family-pal.com/api/nutrition/...`; dev: `https://dev.my-family-pal.com/api/nutrition/...`), conforme ADR-0018 |
| Gestão | `Admin<Nome>` na API do backoffice, em funções próprias (`AdminCommand`, `AdminQuery`), com o caso de uso do app e o autor "Equipe My Family Pal" (ADR-0061, DEC-1500). Hoje: receitas, cardápio, alimentos, metas, restrições e diário (só leitura) |
| RF | `01-requisitos-funcionais/02-alimentacao`; gestão: `RF-BKO-API-003` a `-005` |
| Código | `codigo/servicos/servicos-cqrs/servico-alimentacao` (a criar a partir de `_template-servico`) |
| Contratos | `03-arquitetura/01-sistema/03-cqrs-e-eventos` e `codigo/contratos/` |
| Dono / status | A definir / rascunho |

Documentação local (decisões, runbook): `docs/`, a partir de [`_template-servico`](../_template-servico/docs/README.md).

## Qualidade, CI e ambiente local

- Região AWS: `us-east-1`. CI: `.github/workflows/ci-servicos.yml` (todos os serviços num job só, `DEC-1691`) e `ci-contratos.yml`; template de PR: `.github/PULL_REQUEST_TEMPLATE/servicos-cqrs.md` ([ADR-0036](../../../03-arquitetura/01-sistema/02-decisoes-adr/0036-workflows-github-templates-de-pr-e-testes-locais.md)).
- Como rodar: `pnpm dev` do lado command ou query, ou o ambiente local completo ([`codigo/ambiente-local`](../../../codigo/ambiente-local/README.md), [ADR-0035](../../../03-arquitetura/01-sistema/02-decisoes-adr/0035-ambiente-local-completo.md)) para mudanças que atravessam serviços; evidência no PR conforme o template.
