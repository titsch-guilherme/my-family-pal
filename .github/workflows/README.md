---
id: GH-WORKFLOWS
status: proposto
deriva_de: [03-arquitetura/01-sistema/02-decisoes-adr/0036-workflows-github-templates-de-pr-e-testes-locais.md, 03-arquitetura/01-sistema/02-decisoes-adr/0009-ci-cd-github-actions-oidc.md, 07-devops/ci-cd]
afeta: [codigo, landing-page, web-app, web-admin-app, app-android, app-ios, api-agente, servicos-cqrs, codigo/infra, codigo/contratos]
atualizado: 2026-12-24
---

# .github/workflows

Estrutura **planejada** dos workflows do GitHub Actions. Decisão: [ADR-0036](../../03-arquitetura/01-sistema/02-decisoes-adr/0036-workflows-github-templates-de-pr-e-testes-locais.md) (proposto); pipelines e promoção dev → prod: [`07-devops/ci-cd`](../../07-devops/ci-cd/README.md).

> **Ativos:** `ci-docs.yml` (2026-12-11, BKL-024), com as checagens de documentos que não dependem de código, e, desde 2026-12-12, os da infraestrutura: `ci-infra.yml`, `_cdk-deploy.yml`, `deploy-dev.yml`, `deploy-prod.yml` e `deploy-platform.yml`, com o setup comum na ação composta [`../actions/infra-setup`](../actions/infra-setup/action.yml). Desde 2026-12-14 (code review cr01, BKO-017 e TRV-011): `ci-web-admin-app.yml`, `ci-contratos.yml`, `ci-servicos.yml`, `ci-web-app.yml` e `ci-landing-page.yml`, com o setup de Node sem AWS na ação composta [`../actions/node-setup`](../actions/node-setup/action.yml). Os que falam com a AWS esperam a variável `MFP_CI_AWS_READY=true` (segredos, variáveis e Environments em [`07-devops/ci-cd` §5.1](../../07-devops/ci-cd/README.md#51-configuração-do-github-para-a-infraestrutura)). **Próximo passo:** `ci-app-android.yml`, `ci-app-ios.yml`, `ci-api-agente.yml` → `_frontend-deploy.yml`; depois, a proteção de `main` (checks `<workflow> / resultado`).

## Arquivos previstos

| Arquivo | Tipo | Caminhos que o acionam (job `changes`) | Resumo |
|---|---|---|---|
| `ci-web-app.yml` | CI | `codigo/apps/web-app/**`, pacotes web, contratos, base | **Ativo** (2026-12-14, cr01 TRV-011). Matriz: shell, cada remote e os pacotes web; typecheck, test, lint (arquitetura, onde existe), build; job que falha se um remote ou pacote novo ficar fora da matriz. Chamado também pelo `deploy-dev`. A fazer: contrato de remote, bundle, E2E headless |
| `ci-e2e.yml` | CI | todo PR e `push` em `main` | **Ativo** (2026-12-14, ADR-0066). Job `caixa-preta`: roda `check-black-box.mjs` de `codigo/e2e-mobile` (com `--base` no PR: a lista LEGACY de fluxos mock só diminui; fluxo fora dela tem de entrar com a conta de teste) e de `codigo/e2e-web`. Só lê arquivos, sem aparelho nem segredo. |
| `ci-web-admin-app.yml` | CI | `codigo/apps/web-admin-app/**`, pacotes web, contratos, base | **Ativo.** Typecheck, test, lint (regras de arquitetura), build (Vite); chamado também pelo `deploy-dev`. A fazer: axe |
| `ci-landing-page.yml` | CI | `codigo/apps/landing-page/**`, pacotes web, base | **Ativo** (2026-12-14, cr01 TRV-011). Typecheck, test, lint (arquitetura), build; chamado também pelo `deploy-dev`. A fazer: pré-renderização, SEO, `/.well-known/*` |
| `ci-app-android.yml` | CI | `codigo/apps/app-android/**` | Gradle no Linux: build debug, testes JVM, `verifyArchitecture`, Android Lint, Compose/Robolectric. **Sem emulador** |
| `ci-app-ios.yml` | CI | `codigo/apps/app-ios/**` | Só o que roda **sem Mac**: regras de dependência, lint, pacotes Swift compatíveis com Linux (se houver) |
| `ci-servicos.yml` | CI | `codigo/servicos/servicos-cqrs/**`, `service-kit`, contratos, base | **Ativo** (2026-12-14, cr01 TRV-011). Matriz serviço × lado e `service-kit`: typecheck, test, bundle; job que falha se um lado novo ficar fora da matriz. Chamado também pelo `deploy-dev`. A fazer: cobertura, DynamoDB Local como *service container* |
| `ci-api-agente.yml` | CI (+ agendado) | `codigo/servicos/api-agente/**`, `service-kit`, contratos, base | **Ativo** (2026-12-23). Typecheck, test (com o de arquitetura) e pacote do container. A fazer, com o código correspondente: contrato das ferramentas, conversas roteirizadas, imagem sem publicar; agendado: avaliação semanal em `dev` |
| `ci-mcp-backoffice.yml` | CI | `codigo/servicos/mcp-backoffice/**`, serviços, `service-kit`, contratos, dados de exemplo, base | **Ativo** (2026-12-24). Typecheck, test (paridade com os contratos, cliente MCP oficial, arquitetura) e pacote do Lambda |
| `ci-contratos.yml` | CI | `codigo/contratos/**` | **Ativo.** Typecheck do núcleo e todo schema em draft 2020-12 compilando no Ajv 2020 (`strictSchema`), públicos e espelhos `Admin*`; a deriva dos espelhos fica no `ci-docs` (`admin_contracts.py check`). A fazer: exemplos, retrocompatibilidade, cobertura do catálogo, flags |
| `ci-infra.yml` | CI (+ agendado) | `codigo/infra/**`, serviços, `service-kit`, contratos, base, workflows de infra | **Ativo.** Typecheck, testes, `cdk synth` de `dev`, `org` e `platform` com IDs fictícios e `cdk-nag`; `cdk diff` (OIDC `mfp-ci-plan`) comentado no PR sem IDs; agendado: `cdk drift` de `dev` |
| `ci-docs.yml` | CI | todo PR e `push` em `main` | **Ativo.** `verificar_merge.py marcadores`, `gerar_indices.py --verificar` (índice gerado não entra no git, `DEC-1360`) e a geração deles, `registros.py verificar` (um arquivo por `DEC`, `DIV` e `PQ`, sem id repetido), `catalogo_de_textos.py verificar`, `especificacao.py verificar`, `validacao.py verificar`, `navigation_map.py verificar` e o teste dele, `admin_contracts.py check` (espelhos `Admin*` e catálogo administrativo iguais aos contratos públicos, ADR-0069), `avaliacao.py verificar` (tabelas do catálogo de ferramentas do assistente iguais aos contratos, RN-IA-FERRAMENTAS-006) (só Python da biblioteca padrão, sem segredo). A fazer: links relativos e front matter (templates de PR são exceção) e o filtro de caminho pelo job `changes` |
| `deploy-dev.yml` | Deploy | `push` em `main` (ou `workflow_dispatch`, que só roda na `main`) | **Ativo.** Antes do synth, chama `ci-servicos`, `ci-api-agente`, `ci-web-app`, `ci-web-admin-app` e `ci-landing-page` no mesmo SHA (cr01, TRV-011). Synth único por SHA (`dev` e, quando existir, `prod`), checagem `verificar-sem-mock` em cada montagem ([ADR-0067](../../03-arquitetura/01-sistema/02-decisoes-adr/0067-nenhum-codigo-simulado-em-artefatos-de-dev-e-prod.md)), artefato cifrado, deploy em `dev` e fumaça (`07-devops/ci-cd/_ferramentas/fumaca.py`). Execução manual em outra branch não faz nada, para não levar código sem revisão a `dev` nem gerar montagem de prod promovível. O resto do G2 (E2E, avaliação do assistente) entra quando essas suítes rodarem na CI |
| `deploy-prod.yml` | Deploy | `workflow_dispatch` (SHA completo aprovado em `dev`) | **Ativo.** Confere o `deploy-dev` bem-sucedido do SHA numa execução da `main`, publica no resumo o `cdk diff` da montagem contra prod (`mfp-ci-plan`, sem IDs) antes da aprovação no Environment `prod`, implanta o mesmo artefato e roda a fumaça de prod (cr01, TRV-011). A fazer: deploy gradual com rollback por alarme |
| `../actions/node-setup` | Ação composta | — | **Ativa.** Node/pnpm fixados, conferência de toolchain, `pnpm install --frozen-lockfile` (substitui o `_node.yml` previsto) |
| `_cdk-deploy.yml` | Reutilizável | — | **Ativo.** Decifra o `cdk.out`, roda `verificar-sem-mock` nele (em prod, também os interruptores do login de teste do ADR-0066 desligados), OIDC `mfp-ci-deploy` da conta alvo, `cdk deploy` do assembly pronto |
| `android-release.yml` | Release | `push` em `main` que toca o app Android (dev) ou `workflow_dispatch` (dev ou prod) | **Ativo** (ADR-0057). Build assinado: `devRelease` para o Firebase App Distribution (`dev-testers`) e, em prod, o AAB `prodRelease` como artefato para a Play Console e o APK `prodRelease` para o App Distribution do projeto de prod (`prod-testers`, DEC-455). Antes de distribuir: `verifyArchitecture`, os testes JVM (`testDevDebugUnitTest`, cr01 TRV-011), `NoTestSignInInProdTest` (prod) e `verificar-sem-mock` no APK/AAB ([ADR-0067](../../03-arquitetura/01-sistema/02-decisoes-adr/0067-nenhum-codigo-simulado-em-artefatos-de-dev-e-prod.md)) |
| `deploy-platform.yml` | Deploy | `workflow_dispatch` (`org`, `security`, `shared`) | **Ativo.** Synth, `cdk diff` no resumo, aprovação no Environment `org` ou `platform`, deploy |
| `_frontend-deploy.yml` | Reutilizável | — | `s3 sync` com cache correto, `config.json`, invalidação |

## Regras

- Runner **Linux** em todos; nenhum runner macOS e nenhum emulador/simulador. Testes com dispositivo, builds iOS e builds de loja são **locais**, com evidência no PR (templates em [`../PULL_REQUEST_TEMPLATE/`](../PULL_REQUEST_TEMPLATE/)).
- Apps móveis **não** têm workflow de deploy: distribuição pela Play Console e pelo TestFlight a partir da máquina do desenvolvedor.
- Filtro de caminho por job `changes` (não por `on.paths`); job final `resultado` sempre reporta e é o check obrigatório.
- Ações de terceiros fixadas por SHA; `permissions:` mínimas; OIDC sem chaves de acesso (ADR-0009).
- Prefixo `_` = reutilizável (`workflow_call`); `ci-<componente>` usa o nome do componente igual ao das demais pastas.
