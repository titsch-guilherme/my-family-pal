---
id: COMP-servico-saude
status: aprovado
deriva_de: [01-requisitos-funcionais/03-saude-e-exercicios, 03-arquitetura/02-por-componente/servicos-cqrs]
afeta: [api-agente]
atualizado: 2026-12-07
aprovado_em: 2026-12-07   # revisão do responsável (iteração 07)
---

# servico-saude

Treinos, objetivos e progresso (módulo 03). Trata dados de saúde (sensíveis): ver `02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade`.

| Item | Valor |
|---|---|
| Parte de | [servicos-cqrs](../README.md) |
| Rota | `/api/health/v1/commands/<Command>` e `/api/health/v1/queries/<Query>` (prod: `https://my-family-pal.com/api/health/...`; dev: `https://dev.my-family-pal.com/api/health/...`), conforme ADR-0018 |
| Gestão | `Admin<Nome>` na API do backoffice, em funções próprias (`AdminCommand`, `AdminQuery`), com o caso de uso do app e o autor "Equipe My Family Pal" (ADR-0061, DEC-1500). Hoje: treinos, plano, objetivos, progresso e avaliações (os dois últimos só leitura), com revelação ativa |
| RF | `01-requisitos-funcionais/03-saude-e-exercicios`; gestão: `RF-BKO-API-009` |
| Código | [`codigo/servicos/servicos-cqrs/servico-saude`](../../../codigo/servicos/servicos-cqrs/servico-saude/README.md) (`command-side` e `query-side`, gerados de `_template-servico`) |
| Contratos | `03-arquitetura/01-sistema/03-cqrs-e-eventos` e `codigo/contratos/` |
| Dono / status | A definir / em implementação (24 commands e 12 queries de `codigo/contratos/health`, testes por cenário dos RF do módulo 03) |

Documentação local (decisões, runbook): `docs/`, a partir de [`_template-servico`](../_template-servico/docs/README.md).

## Qualidade, CI e ambiente local

- Região AWS: `us-east-1`. CI: `.github/workflows/ci-servicos.yml` (todos os serviços num job só, `DEC-1691`) e `ci-contratos.yml`; template de PR: `.github/PULL_REQUEST_TEMPLATE/servicos-cqrs.md` ([ADR-0036](../../../03-arquitetura/01-sistema/02-decisoes-adr/0036-workflows-github-templates-de-pr-e-testes-locais.md)).
- Como rodar: `pnpm dev` do lado command ou query (perfil `memory`: o command-side já conhece a família de exemplo `familia-guilherme` pelo `x-dev-actor`; o query-side só recebe dados no perfil `full`, onde o projetor consome `mfp.health.*` e `mfp.family.*`), ou o ambiente local completo ([`codigo/ambiente-local`](../../../codigo/ambiente-local/README.md), [ADR-0035](../../../03-arquitetura/01-sistema/02-decisoes-adr/0035-ambiente-local-completo.md)) para mudanças que atravessam serviços; evidência no PR conforme o template.
