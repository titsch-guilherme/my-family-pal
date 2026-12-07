---
id: COMP-web-app
status: rascunho
deriva_de: [03-arquitetura/02-por-componente/web-app, 02-requisitos-nao-funcionais/02-por-componente/web-app, 03-arquitetura/01-sistema/09-modulos-e-camadas, ADR-0032]
afeta: [api-agente, servicos-cqrs]
atualizado: 2026-12-07
---

# web-app

Aplicação web do cliente, com funcionalidades equivalentes às dos apps, servida sob o path `/app`. Organizada em microfrontends: um shell (host) e um remote por módulo de domínio, publicados de forma independente.

## Resumo

| Item | Valor |
|---|---|
| Tipo | Frontend web (SPA em microfrontends, Module Federation) |
| Stack | React 19.3.1 (React web "normal", não React Native), TypeScript 7.0.2, React Router 8.5.3, TanStack Query 5.108.6, webpack 5.113.0 + `@module-federation/enhanced` 2.9.7, swc; Node 26.14.0 só no build; estáticos em S3 + CloudFront |
| Peças implantáveis | shell `@mfp/web-app-shell` (`/app/`) e 9 remotes `@mfp/web-app-<id>` (`/app/remotes/<id>/`): `account`, `family`, `home`, `foods`, `recipes`, `menu`, `workouts`, `goals`, `assistant` |
| Pacotes técnicos usados | `@mfp/web-networking`, `@mfp/web-auth`, `@mfp/web-navigation`, `@mfp/web-telemetry`, `@mfp/web-config`, `@mfp/web-runtime`, `@mfp/ui`, `@mfp/contracts` |
| Dono | A definir |
| Status | rascunho — fundação de código criada (iteração 06): fluxo completo em `family` (lista de membros, adaptador HTTP + fake), demais módulos com estrutura e página placeholder |

## Requisitos de origem

- RF: `01-requisitos-funcionais/` (todos os módulos ativos); mapa módulo → RF em [`03-arquitetura/01-sistema/09-modulos-e-camadas`](../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md)
- RNF específicos do componente: desempenho (inclui orçamento por remote), escalabilidade, compatibilidade, segurança, usabilidade, observabilidade, disponibilidade

## Arquitetura, RNF e código

- RNF: [`02-requisitos-nao-funcionais/02-por-componente/web-app`](../../02-requisitos-nao-funcionais/02-por-componente/web-app/README.md) (e os compartilhados em `02-requisitos-nao-funcionais/01-sistema`)
- Arquitetura (microfrontends, contrato de remote, camadas, deploy, CSP, versionamento): [`03-arquitetura/02-por-componente/web-app`](../../03-arquitetura/02-por-componente/web-app/README.md)
- Código: [`codigo/apps/web-app`](../../codigo/apps/web-app/README.md) (esta pasta só tem documentação)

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

## Documentação local

- [`docs/decisoes`](docs/decisoes/README.md) e [`docs/runbook`](docs/runbook/README.md) (rodar local, build, deploy de um remote, rollback, troubleshooting).
