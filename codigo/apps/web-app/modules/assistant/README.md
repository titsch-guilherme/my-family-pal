---
id: CODIGO-WEB-APP-MODULE-ASSISTANT
status: rascunho
deriva_de: [03-arquitetura/02-por-componente/web-app, 03-arquitetura/01-sistema/09-modulos-e-camadas]
afeta: [web-app]
atualizado: 2026-12-07
---

# `@mfp/web-app-assistant` — Assistente

Remote Module Federation do web-app. Assistente da família (chat e confirmações). Origem: `01-requisitos-funcionais/04-assistente-ia/capacidades/*`.

**Estado:** esqueleto — camadas criadas, um caso de uso (`listAssistantSuggestions`) com adaptador fake e uma página placeholder. O adaptador HTTP entra quando o contrato existir em `codigo/contratos`.

| Camada | Arquivo |
|---|---|
| domain | `src/domain/assistant-suggestion.ts`, porta `src/domain/assistant-suggestion-repository.ts` |
| application | `src/application/list-assistant-suggestions.ts` |
| adapters/outbound | `src/adapters/outbound/fake-assistant-suggestion-repository.ts` |
| adapters/inbound | `src/adapters/inbound/ui/AssistantPage.tsx`, `use-assistant-suggestions.ts` |
| di | `src/di/assistant-dependencies.tsx` |
| contrato do remote | `src/module.tsx` (exposto como `./Module`) |

Comandos: `pnpm --filter @mfp/web-app-assistant dev` (standalone em http://localhost:3109/app/assistant), `build`, `test`, `typecheck`. Arquitetura e regras: [`codigo/apps/web-app/README.md`](../../README.md).
