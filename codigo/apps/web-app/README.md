---
id: CODIGO-APPS-WEB-APP
status: rascunho
deriva_de: [04-componentes/web-app, 03-arquitetura/02-por-componente/web-app, 03-arquitetura/01-sistema/09-modulos-e-camadas, ADR-0030]
afeta: [web-app]
atualizado: 2027-01-01
---

# web-app (código)

Microfrontends com webpack 5 + Module Federation 2 (`@module-federation/enhanced`). Arquitetura e decisões: [`03-arquitetura/02-por-componente/web-app`](../../../03-arquitetura/02-por-componente/web-app/README.md). Ficha e runbook: [`04-componentes/web-app`](../../../04-componentes/web-app/README.md).

```
apps/web-app/
├── tooling/                    não é pacote: config única de webpack e checagem de arquitetura
│   ├── create-config.mjs       createShellConfig / createRemoteConfig (swc-loader, MF, dev server)
│   ├── web-app.mjs             portas de dev, containerName, lista de compartilhados singleton
│   ├── check-architecture.ts   regras R1–R8 (executadas pelo teste tests/architecture.test.ts do shell)
│   └── index.html              template HTML
├── shell/                      @mfp/web-app-shell — host (publicPath /app/)
│   ├── public/config.json      config de dev (URLs locais dos remotes, auth dev, adaptadores fake)
│   └── src/{index.ts, bootstrap.tsx, app/, layout/, auth/, remotes/}
└── modules/<id>/               @mfp/web-app-<id> — remote (publicPath /app/remotes/<id>/)
    └── src/
        ├── domain/             entidades, regras puras, portas (<X>Repository)
        ├── application/        casos de uso (dependem só de domain)
        ├── adapters/outbound/  http (via @mfp/web-networking) e fake
        ├── adapters/inbound/ui páginas e hooks TanStack Query
        ├── di/                 provider React que compõe adaptadores + casos de uso
        ├── module.tsx          contrato do remote (exposto como ./Module)
        ├── index.ts            bootstrap assíncrono da página standalone (só dev)
        └── standalone.tsx
```

Módulos: `account`, `family` (fluxo completo), `home`, `foods`, `recipes`, `menu`, `workouts`, `goals`, `assistant`, `onboarding` (sem endereço: o shell o abre sobre o Início, ADR-0091), `tasks`, `calendar` — catálogo em [`03-arquitetura/01-sistema/09-modulos-e-camadas`](../../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md).

## Contrato de remote

Definido em [`03-arquitetura/02-por-componente/web-app`, seção 2](../../../03-arquitetura/02-por-componente/web-app/README.md#2-contrato-de-remote). Em resumo: container `mfp_<id>`, expõe **só** `./Module` com `default: FeatureModule<'<id>'>` (`@mfp/web-navigation/react`), publicado em `/app/remotes/<id>/` (`remoteEntry.js` + `mf-manifest.json`) e descoberto pelo `config.json`. Constantes em `tooling/web-app.mjs` (`containerName`, `SHARED_SINGLETONS`, portas).

Adicionar um módulo: criar `modules/<id>` (copiar um placeholder), acrescentar `<id>` em `MODULE_IDS`/`MODULE_MOUNTS`/`routes` (`@mfp/web-navigation`), em `REMOTE_DEV_PORTS` (`tooling/web-app.mjs`), em `MODULE_LABELS` do shell e no `config.json`. A checagem de arquitetura falha se as listas divergirem.

## Comandos (em `codigo/`, Node 26.14.0)

| Ação | Comando |
|---|---|
| Instalar | `pnpm install` |
| Shell em dev | `pnpm --filter @mfp/web-app-shell dev` → http://localhost:3000/app/ |
| Remote em dev | `pnpm --filter @mfp/web-app-family dev` → manifest em http://localhost:3102/app/remotes/family/mf-manifest.json; standalone em http://localhost:3102/app/family |
| Todos os remotes | `pnpm --filter "./apps/web-app/modules/*" --parallel dev` |
| Build (shell + remotes) | `pnpm --filter "./apps/web-app/**" build` |
| Testes / tipos | `pnpm -r test`, `pnpm -r typecheck` |
| Teclado e folhas num navegador de verdade (com os servidores de dev no ar; precisa do `playwright`) | `node apps/web-app/tooling/check-keyboard.mjs` |
| Regras de dependência | `pnpm --filter @mfp/web-app-shell lint` |

Portas: shell 3000; `account` 3101, `family` 3102, `home` 3103, `foods` 3104, `recipes` 3105, `menu` 3106, `workouts` 3107, `goals` 3108, `assistant` 3109, `onboarding` 3110, `tasks` 3111, `calendar` 3112. Remote que não estiver rodando aparece como "indisponível" no shell.

## Regras de dependência (verificadas)

`tooling/check-architecture.ts`, executado por `shell/tests/architecture.test.ts` (sem ESLint: o TypeScript 7 nativo ainda não expõe a API usada pelo typescript-eslint):

- R1 módulo não importa outro módulo (`@mfp/web-app-*` ou caminho relativo para fora da sua pasta);
- R2 `domain/` só importa `domain/` e não usa fetch/DOM/storage;
- R3 `application/` só importa `domain/` e `application/`;
- R4 `adapters/outbound/` não importa UI nem `di/`;
- R5 shell não importa remotes estaticamente;
- R6 pacotes técnicos (`pacotes/web-*`, `pacotes/ui-web`) não importam módulos;
- R7 nenhum `package.json` do web-app depende de `@mfp/web-app-*`;
- R8 o que um arquivo guarda na memória da página (`const x = new Map()`, `let x`, listas no topo do arquivo) sai com a família: ou o arquivo se registra em `onFamilyForgotten` (`@mfp/web-runtime`), ou o nome entra, com o motivo, na lista `NOT_OF_THE_FAMILY` da checagem (DIV-2772);
- além disso: pastas de `modules/`, `MODULE_IDS` e portas de dev coincidem.

## Textos e traduções

Os `texts.generated.ts` de cada módulo e do shell são **gerados** do catálogo único de textos, [`01-requisitos-funcionais/_artefatos/catalogo-de-textos`](../../../01-requisitos-funcionais/_artefatos/catalogo-de-textos/README.md), em en-US (primário) e pt-BR. Não edite esses arquivos: mude o catálogo e rode `python3 -I 01-requisitos-funcionais/_artefatos/_ferramentas/catalogo_de_textos.py gerar` na raiz do repositório. Texto de UI não se escreve direto no código (RNF-I18N-001).
