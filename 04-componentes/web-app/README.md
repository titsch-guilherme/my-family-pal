---
id: COMP-web-app
status: rascunho
deriva_de: [03-arquitetura/02-por-componente/web-app, 02-requisitos-nao-funcionais/02-por-componente/web-app, 03-arquitetura/01-sistema/09-modulos-e-camadas, ADR-0032, ADR-0034]
afeta: [api-agente, servicos-cqrs]
atualizado: 2026-12-07
---

# web-app

Aplicação web do cliente, com funcionalidades equivalentes às dos apps, servida sob o path `/app`. Organizada em microfrontends: um shell (host) e um remote por módulo de domínio, publicados de forma independente.

## Resumo

| Item | Valor |
|---|---|
| Tipo | Frontend web (SPA em microfrontends, Module Federation) |
| Stack | React 19.3 (React web "normal", não React Native), TypeScript 7, React Router 8, TanStack Query 5, webpack 5 + Module Federation 2 (`@module-federation/enhanced`), swc; Node 26.14.0 só no build; estáticos em S3 + CloudFront. Versões exatas: [`09-modulos-e-camadas` §7](../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md#7-versões-de-toolchain-por-plataforma) |
| Módulos | Shell `@mfp/web-app-shell` (`/app/`) e 9 remotes `@mfp/web-app-<id>` (`/app/remotes/<id>/`): `account`, `family`, `home`, `foods`, `recipes`, `menu`, `workouts`, `goals`, `assistant` ([`09-modulos-e-camadas`](../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md)). Pacotes técnicos: `@mfp/web-networking`, `@mfp/web-auth`, `@mfp/web-navigation`, `@mfp/web-telemetry`, `@mfp/web-config`, `@mfp/web-runtime`, `@mfp/ui`, `@mfp/contracts` |
| Dono | A definir |
| Status | rascunho — fundação de código criada (iteração 06): fluxo completo em `family` (lista de membros, adaptador HTTP + fake, DTO provisório), demais módulos com estrutura e página placeholder; Cognito real, RUM e fontes pendentes |

## Requisitos de origem

- RF: `01-requisitos-funcionais/` (todos os módulos ativos); mapa módulo → RF em [`09-modulos-e-camadas`](../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md#5-mapeamento-módulo--rf--serviço--rota)
- RNF específicos do componente: desempenho (inclui orçamento por remote), escalabilidade, compatibilidade, segurança, usabilidade, observabilidade, disponibilidade, manutenibilidade (RNF-WEB-MANUT-001)

## Arquitetura, RNF e código

- RNF: [`02-requisitos-nao-funcionais/02-por-componente/web-app`](../../02-requisitos-nao-funcionais/02-por-componente/web-app/README.md) (e os compartilhados em `02-requisitos-nao-funcionais/01-sistema`)
- Arquitetura (microfrontends, contrato de remote, camadas, deploy, CSP, versionamento): [`03-arquitetura/02-por-componente/web-app`](../../03-arquitetura/02-por-componente/web-app/README.md)
- Código: [`codigo/apps/web-app`](../../codigo/apps/web-app/README.md) (esta pasta só tem documentação)

## Como rodar

A partir de `codigo/`, com Node 26.14.0 e pnpm 12:

```bash
pnpm install
pnpm --filter @mfp/web-app-shell dev                     # shell em http://localhost:3000/app/
pnpm --filter "./apps/web-app/modules/*" --parallel dev  # remotes em :3101–:3109
pnpm --filter "./apps/web-app/**" typecheck              # também: test, build
pnpm --filter @mfp/web-app-shell lint                    # regras de dependência entre módulos/camadas
```

Portas, build de um remote, deploy independente, rollback e troubleshooting no [runbook](docs/runbook/README.md).

## Qualidade, CI e ambiente local

Decisões de 2026-12-07 ([ADR-0036](../../03-arquitetura/01-sistema/02-decisoes-adr/0036-workflows-github-templates-de-pr-e-testes-locais.md), [ADR-0035](../../03-arquitetura/01-sistema/02-decisoes-adr/0035-ambiente-local-completo.md); ADRs `proposto` até a revisão):

| Item | Valor |
|---|---|
| Região AWS | `us-east-1` (primária; ADR-0002 aprovado com a mudança) |
| Workflow de CI | `.github/workflows/ci-web-app.yml`, com filtro de caminho em `codigo/apps/web-app/**` e `codigo/pacotes/**` |
| O que a CI roda | typecheck, testes, checagem de arquitetura e build do shell e dos remotes (sem navegador de dispositivo) |
| Template de PR | `.github/PULL_REQUEST_TEMPLATE/web-app.md` (Definition of Done do componente; todo PR segue o template) |
| Testado só localmente, com evidência no PR | verificação visual no navegador (e testes de ponta a ponta, se houver); anexar screenshots/relatório ao PR quando a tela mudar |
| Ambiente local | ambiente completo (serviços, dados e frontends) em [`codigo/ambiente-local`](../../codigo/ambiente-local/README.md) ([ADR-0035](../../03-arquitetura/01-sistema/02-decisoes-adr/0035-ambiente-local-completo.md)), para mudanças transversais sem depender do `dev` |
| Analytics | Google Analytics 4 com consentimento (revisão da observabilidade, 2026-12-07; PQ-201) |
| Idiomas e unidades | en-US e pt-BR desde o início; unidade configurável, dados em SI (PQ-147) |

## URLs por ambiente

| Ambiente | Acesso | Remotes |
|---|---|---|
| prod | `https://my-family-pal.com/app` | `https://my-family-pal.com/app/remotes/<id>/mf-manifest.json` |
| dev | `https://dev.my-family-pal.com/app` | `https://dev.my-family-pal.com/app/remotes/<id>/mf-manifest.json` |
| local | `http://localhost:3000/app/` | `http://localhost:31NN/app/remotes/<id>/mf-manifest.json` (portas no runbook) |

Novos ambientes (`test.`, `performance-test.`) seguem o mesmo padrão; ambiente é parâmetro (ver `03-arquitetura/01-sistema/07-infraestrutura`). O que muda por ambiente está só no `config.json` gerado pelo IaC.

## Notas

- SPA com fallback para `index.html` em `/app*` no CloudFront, **exceto** `/app/remotes/*`, `/app/config.json` e arquivos com extensão.
- Chama `/api` e `/agent` na mesma origem (sem CORS).
- Um remote fora do ar não derruba o app: a área dele mostra "indisponível" com nova tentativa.
- O remote `family` também atende `/app/invite/:token` (aceite pela web, ADR-0023).

## Documentação local

- [`docs/decisoes`](docs/decisoes/README.md): decisões locais de implementação
- [`docs/runbook`](docs/runbook/README.md): rodar local, build, deploy de um remote, rollback, troubleshooting

## Perguntas em aberto

Ver a seção "Perguntas em aberto" de [`03-arquitetura/02-por-componente/web-app`](../../03-arquitetura/02-por-componente/web-app/README.md) e do [RNF do componente](../../02-requisitos-nao-funcionais/02-por-componente/web-app/README.md) (orçamento do shell, extração de CSS, remotes fixos ou versionados).
