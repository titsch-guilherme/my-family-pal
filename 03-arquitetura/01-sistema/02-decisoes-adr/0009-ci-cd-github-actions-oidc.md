---
id: ADR-0009
status: aprovado
deriva_de: [98-prompt/2026-12-07-001-initial-review.md (item 4), 02-requisitos-nao-funcionais/01-sistema/seguranca, 02-requisitos-nao-funcionais/01-sistema/manutenibilidade]
afeta: [codigo, 07-devops/ci-cd, landing-page, web-app, web-admin-app, app-android, app-ios, api-agente, servicos-cqrs]
atualizado: 2026-12-07
aprovado_em: 2026-12-07   # revisão do responsável (iteração 07)
---

# ADR-0009 — CI/CD com GitHub Actions, OIDC por conta e promoção dev → prod

## Contexto
O código está num monorepo no GitHub (`codigo/`, [ADR-0030](0030-codigo-em-pasta-raiz-codigo.md)). É preciso entregar frontends, serviços, agente, apps móveis e infraestrutura em contas AWS separadas ([ADR-0001](0001-estrategia-multi-conta-aws.md)) sem credenciais de longa duração e com controle humano sobre produção. Esboço em [`07-devops/ci-cd`](../../../07-devops/ci-cd/README.md).

## Decisão
1. **GitHub Actions** como orquestrador, com workflows filtrados por caminho (`codigo/apps/<app>/**`, `codigo/servicos/**`, `codigo/infra/**`, `codigo/contratos/**`).
2. **OIDC** para AWS: roles `mfp-ci-plan` (PRs, somente leitura + diff) e `mfp-ci-deploy` (por GitHub Environment) em cada conta; nenhuma access key.
3. **Construir uma vez, promover**: o mesmo artefato (bundle de frontend, pacote de função/imagem do agente, `cdk.out`) vai para `dev` automaticamente após merge em `main` e para `prod` após **aprovação manual** no GitHub Environment `prod`, exibindo o diff/change set.
4. Lambdas e agente em prod com **deploy gradual** (alias + canário) e rollback por alarme.
5. Apps móveis: pipelines próprios até as lojas (Play Console / App Store Connect) com faixas internas antes da produção.
   > **Evolução decidida (2026-12-07, revisão do responsável):** por ora não há pipeline de loja na CI. Builds de loja e testes com emulador/simulador rodam no Mac do desenvolvedor, com evidência anexada ao PR, e a distribuição (Play Console/TestFlight) é manual — ver [ADR-0036](0036-workflows-github-templates-de-pr-e-testes-locais.md). Este item volta a valer quando houver runners macOS ou device farm (gatilho em `09-memoria-multi-sessao/decisoes-adiadas.md`, PQ-230).

## Alternativas consideradas
| Opção | Prós | Contras | Motivo |
|---|---|---|---|
| AWS CodePipeline/CodeBuild | Nativo, roda dentro da AWS | Segunda ferramenta além do GitHub (onde já estão PRs e revisões); builds iOS exigem macOS (no CodeBuild, só em frota reservada, com custo fixo) | Rejeitada |
| CDK Pipelines (CodePipeline) | Auto-mutação, multi-conta nativa | Mesmo motivo; acoplamento à CodePipeline | Rejeitada |
| Access keys no GitHub | Simples | Credenciais de longa duração; proibido pela SCP | Rejeitada |
| Build por ambiente | Simples | Prod recebe artefato não testado | Rejeitada |

## Consequências
- Segurança: sem segredos AWS no GitHub; a confiança das roles amarra repositório, branch e Environment.
- Precisa configurar GitHub Environments (`dev`, `prod`) com revisores e regras de proteção da branch `main`.
- Custos: minutos de GitHub Actions (macOS é mais caro) entram no orçamento.
- Adicionar ambiente = novo GitHub Environment + roles OIDC na nova conta.
