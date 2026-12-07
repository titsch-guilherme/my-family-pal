---
id: DEVOPS-README
status: proposto
deriva_de: [AGENTS.md, 03-arquitetura/01-sistema/07-infraestrutura]
afeta: [codigo, codigo/infra]
atualizado: 2026-12-07
---

# 07-devops

Como o My Family Pal é **entregue e operado**: ambientes, pipelines, infraestrutura como código e operação. É nível 4 da hierarquia: deriva das decisões de [`03-arquitetura`](../03-arquitetura/README.md) (em especial [`07-infraestrutura`](../03-arquitetura/01-sistema/07-infraestrutura/README.md)) e não as contradiz.

| Pasta | Conteúdo |
|---|---|
| [`ambientes`](ambientes/README.md) | Matriz de ambientes (`prod`, `dev`, futuros `test`/`performance-test`), contas, domínios, dados, quem acessa, como adicionar um ambiente |
| [`ci-cd`](ci-cd/README.md) | Pipelines por tipo de artefato (frontends, serviços, agente, mobile, IaC, contratos) e promoção dev → prod |
| [`infra-como-codigo`](infra-como-codigo/README.md) | AWS CDK: estrutura de `codigo/infra`, configuração por ambiente, bootstrap, ordem de deploy, nomes e tags |
| [`operacao`](operacao/README.md) | Monitoramento, incidentes, runbooks globais, backups e rotinas |

Resumo das decisões (todas `proposto`): contas AWS por ambiente ([ADR-0001](../03-arquitetura/01-sistema/02-decisoes-adr/0001-estrategia-multi-conta-aws.md)), IaC com AWS CDK em TypeScript ([ADR-0008](../03-arquitetura/01-sistema/02-decisoes-adr/0008-iac-aws-cdk-typescript.md)), CI/CD com GitHub Actions + OIDC e aprovação manual para prod ([ADR-0009](../03-arquitetura/01-sistema/02-decisoes-adr/0009-ci-cd-github-actions-oidc.md)).

O que **não** entra aqui: runbooks de um único componente (ficam em `04-componentes/<componente>/docs/runbook`) e decisões estruturais (ficam em `03-arquitetura`). Código de infraestrutura fica em [`codigo/infra`](../codigo/infra/README.md).
