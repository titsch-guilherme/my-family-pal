---
id: CODIGO-APPS
status: rascunho
deriva_de: [codigo/README, ADR-0030, ADR-0031, ADR-0032]
afeta: [app-android, app-ios, web-app, web-admin-app, landing-page]
atualizado: 2026-12-24
---

# apps

Os cinco clientes. Fundação de código criada na iteração 06; módulos e camadas conforme [`09-modulos-e-camadas`](../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md).

| App | Build | Estrutura | Verificar | README | Ficha |
|---|---|---|---|---|---|
| `app-android` | Gradle (wrapper) | `app/`, `core/<x>/` (10), `feature/<x>/` (9), `build-logic/` | `./gradlew testDebugUnitTest testDevDebugUnitTest testMockDebugUnitTest testProdDebugUnitTest :core:common:test :core:config:test :core:contracts:test verifyArchitecture :app:assembleDevDebug` | [README](app-android/README.md) | [`04-componentes/app-android`](../../04-componentes/app-android/README.md) |
| `app-ios` | SwiftPM + XcodeGen | `MyFamilyPal/App/`, `Packages/Core/` (10 targets), `Packages/Features/<Nome>/` (9), `project.yml` | `scripts/verify.sh`; `scripts/generate-project.sh` + `xcodebuild` | [README](app-ios/README.md) | [`04-componentes/app-ios`](../../04-componentes/app-ios/README.md) |
| `web-app` | webpack 5 + Module Federation (pnpm) | `shell/`, `modules/<id>/` (9 remotes), `tooling/` | `pnpm --filter "./apps/web-app/**" typecheck\|test\|build`; `pnpm --filter @mfp/web-app-shell lint` | [README](web-app/README.md) | [`04-componentes/web-app`](../../04-componentes/web-app/README.md) |
| `web-admin-app` | Vite (pnpm) | `src/app/`, `src/modules/{users-families,catalog,assistant-monitoring}/`, `tooling/` | `pnpm --filter @mfp/web-admin-app typecheck\|test\|lint\|build` | [README](web-admin-app/README.md) | [`04-componentes/web-admin-app`](../../04-componentes/web-admin-app/README.md) |
| `landing-page` | Vite + pré-renderização (pnpm) | `src/app/`, `src/modules/{marketing,invite-fallback}/`, `scripts/` | `pnpm --filter @mfp/landing-page typecheck\|test\|lint\|build` | [README](landing-page/README.md) | [`04-componentes/landing-page`](../../04-componentes/landing-page/README.md) |

Os apps web consomem os pacotes de [`../pacotes`](../pacotes/README.md); Android e iOS ficam fora do workspace pnpm.
