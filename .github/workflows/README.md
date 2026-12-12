---
id: GH-WORKFLOWS
status: proposto
deriva_de: [03-arquitetura/01-sistema/02-decisoes-adr/0036-workflows-github-templates-de-pr-e-testes-locais.md, 03-arquitetura/01-sistema/02-decisoes-adr/0009-ci-cd-github-actions-oidc.md, 07-devops/ci-cd]
afeta: [codigo, landing-page, web-app, web-admin-app, app-android, app-ios, api-agente, servicos-cqrs, codigo/infra, codigo/contratos]
atualizado: 2026-12-11
---

# .github/workflows

Estrutura **planejada** dos workflows do GitHub Actions. Decisão: [ADR-0036](../../03-arquitetura/01-sistema/02-decisoes-adr/0036-workflows-github-templates-de-pr-e-testes-locais.md) (proposto); pipelines e promoção dev → prod: [`07-devops/ci-cd`](../../07-devops/ci-cd/README.md).

> **Um workflow ativo: `ci-docs.yml`** (2026-12-11, BKL-024), com as checagens de documentos que não dependem de código: marcadores de conflito, catálogo de textos, specs e registros de validação. Os demais seguem planejados. **Próximo passo:** criar os arquivos na primeira iteração de implementação, nesta ordem: `_node.yml` → `ci-web-app.yml`, `ci-web-admin-app.yml`, `ci-landing-page.yml`, `ci-servicos.yml`, `ci-contratos.yml` → `ci-app-android.yml`, `ci-app-ios.yml`, `ci-api-agente.yml` → `ci-infra.yml` e `_cdk-deploy.yml`, `_frontend-deploy.yml` → `deploy-dev.yml` → `deploy-prod.yml`; depois, configurar a proteção de `main` (checks `<workflow> / resultado`) e os Environments `dev` e `prod`.

## Arquivos previstos

| Arquivo | Tipo | Caminhos que o acionam (job `changes`) | Resumo |
|---|---|---|---|
| `ci-web-app.yml` | CI | `codigo/apps/web-app/**`, pacotes web, contratos, base | Shell + um job por remote alterado: typecheck, test, lint (arquitetura), build, contrato de remote, bundle, E2E headless |
| `ci-web-admin-app.yml` | CI | `codigo/apps/web-admin-app/**`, pacotes web, contratos, base | Typecheck, test, lint, build (Vite), axe |
| `ci-landing-page.yml` | CI | `codigo/apps/landing-page/**`, pacotes web, base | Idem + pré-renderização, SEO, `/.well-known/*` |
| `ci-app-android.yml` | CI | `codigo/apps/app-android/**` | Gradle no Linux: build debug, testes JVM, `verifyArchitecture`, Android Lint, Compose/Robolectric. **Sem emulador** |
| `ci-app-ios.yml` | CI | `codigo/apps/app-ios/**` | Só o que roda **sem Mac**: regras de dependência, lint, pacotes Swift compatíveis com Linux (se houver) |
| `ci-servicos.yml` | CI | `codigo/servicos/servicos-cqrs/**`, `service-kit`, contratos, base | Matriz serviço × lado: typecheck, test, contrato, cobertura, bundle; DynamoDB Local como *service container* |
| `ci-api-agente.yml` | CI (+ agendado) | `codigo/servicos/api-agente/**`, `service-kit`, contratos, base | Typecheck, test com LLM `mock`, contrato das ferramentas, imagem sem publicar; agendado: avaliação semanal em `dev` |
| `ci-contratos.yml` | CI | `codigo/contratos/**` | Schemas, exemplos, retrocompatibilidade, cobertura do catálogo, flags |
| `ci-infra.yml` | CI (+ agendado) | `codigo/infra/**` | Asserções, `cdk synth`, `cdk-nag`, `cdk diff` (OIDC `mfp-ci-plan`); agendado: drift de `prod` |
| `ci-docs.yml` | CI | todo PR e `push` em `main` | **Ativo.** `verificar_merge.py marcadores`, `catalogo_de_textos.py verificar`, `especificacao.py verificar`, `validacao.py verificar` (só Python da biblioteca padrão, sem segredo). A fazer: links relativos e front matter (templates de PR são exceção) e o filtro de caminho pelo job `changes` |
| `deploy-dev.yml` | Deploy | `push` em `main` | Build único por SHA → implanta só o que mudou em `dev` → G2 (fumaça, integração, E2E, avaliação do assistente com o modelo real) |
| `deploy-prod.yml` | Deploy | `workflow_dispatch` (SHA aprovado em `dev`) | Aprovação manual no Environment `prod` → mesmos artefatos → canário com rollback |
| `_node.yml` | Reutilizável | — | Node/pnpm fixados, conferência de toolchain, `pnpm install --frozen-lockfile`, tarefas por filtro |
| `_cdk-deploy.yml` | Reutilizável | — | OIDC `mfp-ci-deploy`, `cdk deploy` de um `cdk.out` |
| `_frontend-deploy.yml` | Reutilizável | — | `s3 sync` com cache correto, `config.json`, invalidação |

## Regras

- Runner **Linux** em todos; nenhum runner macOS e nenhum emulador/simulador. Testes com dispositivo, builds iOS e builds de loja são **locais**, com evidência no PR (templates em [`../PULL_REQUEST_TEMPLATE/`](../PULL_REQUEST_TEMPLATE/)).
- Apps móveis **não** têm workflow de deploy: distribuição pela Play Console e pelo TestFlight a partir da máquina do desenvolvedor.
- Filtro de caminho por job `changes` (não por `on.paths`); job final `resultado` sempre reporta e é o check obrigatório.
- Ações de terceiros fixadas por SHA; `permissions:` mínimas; OIDC sem chaves de acesso (ADR-0009).
- Prefixo `_` = reutilizável (`workflow_call`); `ci-<componente>` usa o nome do componente igual ao das demais pastas.
