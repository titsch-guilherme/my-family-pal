---
id: CODIGO-WEB-APP-MODULE-ONBOARDING
status: rascunho
deriva_de: [03-arquitetura/02-por-componente/web-app, 03-arquitetura/01-sistema/09-modulos-e-camadas, ADR-0091]
afeta: [web-app]
atualizado: 2026-12-24
---

# `@mfp/web-app-onboarding` — Apresentação dos módulos

Remote Module Federation do web-app: a apresentação animada que abre por cima do Início (módulo [09-onboarding](../../../../../01-requisitos-funcionais/09-onboarding/README.md)), desenhada pela tela aprovada [`onboarding/ApresentacaoModulos`](../../../../../05-design/telas/3-aprovado/onboarding/ApresentacaoModulos/README.md).

Não tem endereço próprio: no lugar de rotas, o contrato traz `homeOverlay`. O shell (`shell/src/onboarding/OnboardingHost.tsx`) decide quando abrir e só então baixa este remote; se ele não chegar ou quebrar, o Início segue normal. As regras do que mostrar e do que gravar ficam em [`@mfp/web-onboarding`](../../../../pacotes/web-onboarding/README.md), e as cenas em `ModuleScene`, do `@mfp/ui`.

| Camada | Arquivo |
|---|---|
| adapters/inbound | `src/adapters/inbound/ui/HomeOverlay.tsx` (páginas pendentes e gravação), `ModuleTour.tsx` (avançar, voltar, pular, teclado e gesto), `page-view.ts` (página do artefato para textos), `onboarding.css` |
| di | `src/di/demo-tour.local.ts` / `.release.ts`: os estados do protótipo por `?onboarding=`, só no build local |
| contrato do remote | `src/module.tsx` (exposto como `./Module`) |

Cada página entra no histórico do navegador, então o voltar do navegador volta uma página; ao fechar, elas saem do histórico.

Comandos: `pnpm --filter @mfp/web-app-onboarding dev` (standalone em http://localhost:3110/app/onboarding), `build`, `test`, `typecheck`. Para ver um estado dentro do app: `http://localhost:3000/app/home?state=vazio&onboarding=boasVindas` (os outros estão no README da tela). Arquitetura e regras: [`codigo/apps/web-app/README.md`](../../README.md).
