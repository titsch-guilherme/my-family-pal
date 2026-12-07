---
id: DEVOPS-AMBIENTES
status: proposto
deriva_de: [98-prompt/2026-12-07-001-initial-review.md (itens 4 e 4.1.1), 03-arquitetura/01-sistema/02-decisoes-adr/0001-estrategia-multi-conta-aws.md, 03-arquitetura/01-sistema/02-decisoes-adr/0003-dominio-e-roteamento-por-path.md, 02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade]
afeta: [landing-page, web-app, web-admin-app, app-android, app-ios, api-agente, servicos-cqrs, codigo/infra]
atualizado: 2026-12-07
---

# Ambientes

Hoje existem dois ambientes: **`prod`** e **`dev`**. A estrutura permite adicionar `test` e `performance-test` só com configuração (conta + arquivo `envs/<ambiente>.ts` + subzona DNS). Arquitetura em [`03-arquitetura/01-sistema/07-infraestrutura`](../../03-arquitetura/01-sistema/07-infraestrutura/README.md).

## 1. Matriz de ambientes

| | `prod` | `dev` | `test` (futuro) | `performance-test` (futuro) |
|---|---|---|---|---|
| Finalidade | Usuários reais | Integração contínua, testes manuais e E2E | Homologação antes de prod (se necessário) | Testes de carga |
| Conta AWS | `mfp-prod` | `mfp-dev` | `mfp-test` | `mfp-perf` |
| OU | `Workloads/Prod` | `Workloads/NonProd` | `Workloads/NonProd` | `Workloads/NonProd` |
| Região | primária ([ADR-0002](../../03-arquitetura/01-sistema/02-decisoes-adr/0002-regiao-aws-primaria.md)) + us-east-1 (edge) | idem | idem | idem |
| Landing / web-app | `my-family-pal.com`, `my-family-pal.com/app` | `dev.my-family-pal.com`, `dev.my-family-pal.com/app` | `test.my-family-pal.com` | `performance-test.my-family-pal.com` |
| API / assistente | `my-family-pal.com/api`, `/agent` | `dev.my-family-pal.com/api`, `/agent` | idem com `test.` | idem com `performance-test.` |
| Backoffice | `admin.my-family-pal.com` | `admin.dev.my-family-pal.com` | `admin.test.…` | `admin.performance-test.…` |
| Login | `auth.my-family-pal.com` | `auth.dev.my-family-pal.com` | `auth.test.…` | `auth.performance-test.…` |
| Zona DNS | apex na `mfp-shared` | `dev.my-family-pal.com` na `mfp-dev` | na própria conta | na própria conta |
| Dados | Reais (pessoais e de saúde) | **Somente sintéticos** e contas de teste | Sintéticos | Sintéticos em volume |
| Cognito / Google | Pool próprio; cliente OAuth do Google próprio | Pool próprio; cadastro restrito a contas convidadas (proposta) | Próprio | Próprio (usuários sintéticos) |
| Firebase | Projeto próprio | Projeto próprio | Opcional | Não |
| Apps móveis | Variante de produção nas lojas | Variante dev (distribuição interna) apontando para `dev.` | Variante test | - |
| Deploy | Após aprovação manual | Automático após merge em `main` | Automático ou manual | Sob demanda |
| Pode ser destruído e recriado | Não | Sim (dados descartáveis) | Sim | Sim (desligar após o teste) |
| Indexação por buscadores | Sim (landing) | Não (`noindex`) | Não | Não |
| Orçamento (AWS Budgets) | A definir | Proposta: US$ 20/mês | A definir | Por campanha |

## 2. Quem acessa (IAM Identity Center)

| Perfil | `prod` | `dev` e demais não produtivos |
|---|---|---|
| Responsável pelo produto | `ReadOnly` no dia a dia; `PlatformAdmin` por elevação temporária; `BreakGlass` em incidente | `PlatformAdmin` |
| Desenvolvedores | `ReadOnly` (se aprovado) | `Developer` |
| Pipeline (GitHub Actions) | `mfp-ci-plan` em PRs; `mfp-ci-deploy` só no Environment `prod` aprovado | `mfp-ci-plan` / `mfp-ci-deploy` |
| Auditoria | `SecurityAudit` | `SecurityAudit` |
| Suporte do backoffice (operadores) | Acesso ao **web-admin-app**, não à AWS | Idem em `dev` |

Detalhes de permission sets e guardrails: [`contas-e-isolamento.md`](../../03-arquitetura/01-sistema/07-infraestrutura/contas-e-isolamento.md#3-acesso-humano-iam-identity-center).

## 3. Como adicionar um ambiente

1. Em `codigo/infra/envs/org.ts`, adicionar a conta (`mfp-<env>`) na OU `Workloads/NonProd`; PR + deploy da app `org`. O StackSet de baseline aplica OIDC, roles de CI e bootstrap do CDK automaticamente.
2. Criar `codigo/infra/envs/<env>.ts` copiando `dev.ts` e ajustando conta, domínio (`<env>.my-family-pal.com`) e opções.
3. Na `mfp-shared`, o IaC adiciona o registro `NS <env>` delegando a subzona (já previsto pela lista de ambientes).
4. Criar o GitHub Environment `<env>` (e revisores, se for o caso) e adicionar o ambiente à matriz do workflow.
5. Fora da AWS: cliente OAuth do Google com as URLs de callback do novo host; projeto Firebase, se necessário; variante dos apps, se necessário.
6. Rodar o pipeline. Nenhuma mudança de código de aplicação é necessária.

Remover: desligar o Environment, destruir as pilhas (as com dados exigem confirmação), remover a delegação DNS e mover a conta para a OU `Suspended` antes de encerrá-la.

## 4. Regras de dados entre ambientes

- **Nunca copiar dados de produção para outros ambientes** (dados de saúde e de menores; LGPD). Reprodução de problemas usa dados sintéticos ou anonimização formal aprovada.
- Ambientes não produtivos usam geradores de dados de teste mantidos em `codigo/` (responsabilidade de `06-qualidade`).
- Chaves, segredos, clientes OAuth e projetos Firebase são **exclusivos de cada ambiente**.
- Logs de `dev` têm retenção curta; ver [`padroes-obrigatorios.md`](../../03-arquitetura/01-sistema/08-observabilidade-e-feature-toggles/padroes-obrigatorios.md).

## Perguntas em aberto

1. `dev` acessível a qualquer conta Google ou só a contas convidadas/allowlist?
2. Haverá um ambiente `test` antes do lançamento, ou `dev` + aprovação manual basta?
3. Orçamento mensal de `prod`.
4. Distribuição da variante dev dos apps: Firebase App Distribution, faixa interna da Play Console e TestFlight?
