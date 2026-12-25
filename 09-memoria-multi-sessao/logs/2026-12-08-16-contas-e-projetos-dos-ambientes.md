---
id: MEM-LOG-2026-12-08-16
iteracao: 16
status: ativo
data: 2026-12-08
executado_por: Claude (Sonnet 5.5)
pedido: "registrar as configurações dos CLIs gcloud, AWS e Firebase para o ambiente dev"; depois "my-family-pal para prod nos dois, criar my-family-pal-dev para dev"
atualizado: 2026-12-08
resumo: "Contas e projetos dos ambientes: conta AWS de `dev`, projetos Google/Firebase `my-family-pal` (prod) e `my-family-pal-dev` (dev), `.firebaserc`"
---

# Iteração 16 — Contas e projetos dos ambientes (AWS, Google Cloud, Firebase)

## Pedido

Registrar os identificadores dos CLIs já autenticados (gcloud, AWS, Firebase) para o ambiente `dev`. Durante a conferência apareceram dois projetos Google com o mesmo nome; o responsável decidiu usar `my-family-pal` para `prod` (Google Cloud e Firebase) e criar `my-family-pal-dev` para `dev`.

## O que foi feito

| Pasta | Mudança |
|---|---|
| Google Cloud / Firebase | Criado o projeto `my-family-pal-dev` (nº 969619362715); Firebase habilitado em `my-family-pal` e em `my-family-pal-dev`; `gcloud config set project my-family-pal-dev` |
| Google Cloud | Projeto `my-family-pal-4620f` (criado por engano em 2026-12-07, sem apps) excluído em 2026-12-08 com o OK do responsável; recuperável por 30 dias com `gcloud projects undelete` |
| raiz | `AGENTS.md` com o bloco do CodeGraph (igual ao `GEMINI.md`) |
| raiz | `.firebaserc` com aliases `dev` (padrão) e `prod` |
| `07-devops/ambientes` | Seção 1.1 "Recursos provisionados": projetos Google/Firebase por ambiente; IDs AWS só por nome de variável |
| `07-devops/infra-como-codigo` | IDs de conta AWS fora do repositório público (`.env` / GitHub Environments) |
| AWS (fora do repositório) | IAM Identity Center da organização ativado em `us-east-1` (console); criados **à mão**, pelo CLI: usuário do responsável, permission set `PlatformAdmin` (`AdministratorAccess`, sessão 8 h) e a atribuição dele na conta de `dev`; perfil `mfp-dev` (sessão SSO `mfp`) no `~/.aws/config`, conferido com `sts get-caller-identity` |
| raiz | `.env.example` versionado; `.env` local ignorado pelo git com os IDs reais |

## Decisões

| Decisão | Quem decidiu | Onde está registrada |
|---|---|---|
| IDs de conta/organização AWS fora do repositório (público): `.env` ignorado + `.env.example` | Responsável | `07-devops/ambientes/README.md` §1.1, `infra-como-codigo` §3 |
| Um projeto Google por ambiente, servindo Google Cloud e Firebase: `my-family-pal` (prod), `my-family-pal-dev` (dev) | Responsável | `07-devops/ambientes/README.md` §1.1 |

## Perguntas em aberto


## Próximos passos sugeridos

- Importar para a app `org` do CDK (ou recriar por ela) o permission set `PlatformAdmin` e a atribuição criados à mão, e criar os demais (`Developer`, `ReadOnly`, `SecurityAudit`, `BreakGlass`) conforme `contas-e-isolamento.md`.
- Encerrar o uso de credenciais root no CLI e conferir que o root da conta de gerenciamento não tem chaves de acesso.
- Vincular conta de faturamento aos projetos Google quando alguma API paga for necessária.

## Observações para a próxima sessão

O nome real da conta AWS de `dev` na organização é "My-family-pal-dev", não o `mfp-dev` previsto em `contas-e-isolamento.md`; alinhar quando a app `org` do CDK assumir a conta (importar ou renomear). O mesmo vale para a conta de gerenciamento, cujo nome na organização difere de `mfp-management`.

Para operar `dev` pelo CLI: `aws sso login --profile mfp-dev` (perfil também em `MFP_AWS_PROFILE_DEV` no `.env`).
