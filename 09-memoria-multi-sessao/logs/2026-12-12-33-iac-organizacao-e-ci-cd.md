---
id: MEM-LOG-2026-12-12-33
iteracao: 33
status: ativo
data: 2026-12-12
executado_por: agente (Claude Code, no Mac do responsável)
pedido: 98-prompt/2026-12-12-001-iac-organizacao-e-ci-cd.md
atualizado: 2026-12-12
resumo: "IaC da organização (apps `org` e `platform` de `codigo/infra`, com `cdk import` do que foi criado à mão, SCP/RCP em estágio `detached`, baseline OIDC por StackSet, trilha, GuardDuty, Access Analyzer, zona apex) e esteira de infraestrutura (`ci-infra`, `deploy-dev`, `deploy-prod`, `deploy-platform`); nada aplicado na AWS ainda"
---

# Iteração 33 — IaC da organização e esteira de CI/CD

## Pedido

IaC da organização AWS adotando (port) o que foi criado à mão na iteração 32, esteira de CI/CD no GitHub Actions e o máximo da infraestrutura das ADRs aprovadas ([prompt](../../98-prompt/2026-12-12-001-iac-organizacao-e-ci-cd.md)).

## O que foi feito

| Pasta | Mudança |
|---|---|
| `codigo/infra` | App `org` (`bin/org.ts`, conta de gerenciamento): `mfp-org-structure` (OUs e contas), `mfp-org-identity` (6 permission sets, incluindo `Developer` e `BreakGlass`, e atribuições do administrador), `mfp-org-billing` (Budgets e anomalia), todos com IDs lógicos fixos para `cdk import` e retidos; `mfp-org-services` (tipos de política, acesso confiável, `mfp-security` como administradora delegada de GuardDuty e Access Analyzer, gestão centralizada de root, StackSets); `mfp-org-guardrails` (11 SCP/RCP e a tag policy de `contas-e-isolamento` §2, em estágio `detached`); `mfp-org-baseline` (StackSets de bootstrap do CDK e de baseline: OIDC, `mfp-ci-plan`, `mfp-ci-deploy`, S3 Block Public Access da conta, encaminhamento de alarmes); `mfp-org-management` (CI da própria conta, trilha organizacional, alarmes) |
| `codigo/infra` | App `platform` (`bin/platform.ts`): `mfp-security-audit` (log archive com KMS, GuardDuty da organização só com a proteção básica, Access Analyzer da organização, barramento e tópico de alarmes) e `mfp-shared-dns` (zona apex com a delegação de `dev`, CAA, `mfp-dns-prod-writer`) |
| `codigo/infra` | `envs/org.ts` e `_org-schema.ts` (validação: só `us-east-1`, sem escrita em `prod` no dia a dia); `_vars.ts` (valores do `.env`; `MFP_PLACEHOLDER_IDS=1` para testes e CI); `scripts/org-import-mapping.ts` (mapeamento do import fora do repositório); 18 testes vitest; `cdk-nag` 3.1.0 nas apps novas |
| `.github` | `ci-infra.yml`, `_cdk-deploy.yml`, `deploy-dev.yml`, `deploy-prod.yml`, `deploy-platform.yml` e a ação `actions/infra-setup`; artefato `cdk.out` cifrado (IDs de conta, repositório público); tudo que fala com a AWS espera `MFP_CI_AWS_READY=true` |
| `07-devops` | `infra-como-codigo` §4.1 (import e ordem de deploy), `ci-cd` §3.5 e §5.1 (segredos, variáveis, Environments), `ambientes` §1.1 |
| `.env.example` | Variáveis da organização (raiz, OUs, Identity Center, e-mails de alerta, modelo de e-mail de root) |

Nada foi aplicado na AWS nem no GitHub: import, deploys, Environments e segredos esperam o ok do responsável.

## Decisões

| Decisão | Quem decidiu | Onde está registrada |
|---|---|---|
| Primeira execução da app `org` manual (bootstrap e `cdk import` com SSO), depois `deploy-platform.yml` com aprovação no Environment `org` | Proposta do agente (aguarda ok) | `07-devops/ci-cd` pergunta 4 |
| Bootstrap do CDK por StackSet nas contas novas; `dev` mantém o bootstrap manual | Proposta do agente | `codigo/infra/lib/org/baseline-stacksets-stack.ts` |
| GuardDuty só com a proteção básica (planos extras desligados por custo) | Proposta do agente | `envs/org.ts` (`guardDutyExtraProtections`) |
| Security Hub e Config entram com o primeiro workload de `prod`; elevação temporária em `prod` fica para `operacao` | Proposta do agente | `infra-como-codigo` §4.1 |

## Perguntas em aberto

- Renomear a conta "My-family-pal-dev" para `mfp-dev` (o IaC mantém o nome atual).
- Elevação temporária em `prod`: TEAM da AWS ou atribuição temporária simples.

## Próximos passos sugeridos

- Com o ok: passos 0 a 10 de `07-devops/infra-como-codigo` §4.1, na ordem.
- `envs/prod.ts` (cliente OAuth do Google de prod, domínio no apex) para o `deploy-prod.yml` ter o que promover.
- `cdk-nag` na app de ambiente.

## Observações para a próxima sessão

- Os IDs lógicos de `codigo/infra/lib/org/ids.ts` são a chave do import: mudar um deles faz o deploy substituir o recurso vivo.
- O perfil `mfp-management` (Billing) não lê Organizations nem Identity Center: o import exige o root ou o `BreakGlass` na conta de gerenciamento.
