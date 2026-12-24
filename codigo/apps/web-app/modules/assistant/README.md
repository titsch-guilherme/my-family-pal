---
id: CODIGO-WEB-APP-MODULE-ASSISTANT
status: rascunho
deriva_de: [03-arquitetura/02-por-componente/web-app, 03-arquitetura/01-sistema/09-modulos-e-camadas]
afeta: [web-app]
atualizado: 2026-12-24
---

# `@mfp/web-app-assistant` — Assistente

Remote Module Federation do web-app. Assistente da família (chat e confirmações). Origem: `01-requisitos-funcionais/04-assistente-ia/capacidades/*`.

**Estado:** início e conversa em tempo real, cartões de confirmação, de proposta, de escolha e de visualização, "Desfazer", avaliação da resposta, "Conversas" e "Ações do assistente". A foto (`use-photo.tsx`) é reduzida no aparelho e vai direto ao armazenamento, sem o token da pessoa (ADR-0055). Ainda não têm tela: ditado, o modo treino e o cartão do treino concluído. Um tipo de parte que esta versão não conhece fica fora da conversa: nunca aparece o dado cru.

O link de um convite só é lido no toque em "Compartilhar convite", direto do serviço de família, e não fica guardado (`RF-IA-CONVERSA-010`). O leitor de código não existe no web. Depois de cada ação do assistente, as outras telas leem de novo os dados, e o idioma e as unidades mudam na hora.

| Camada | Arquivo |
|---|---|
| domain | `src/domain/conversation.ts` (partes, estados e o que cada evento muda na conversa), porta `src/domain/assistant-gateway.ts` |
| application | `src/application/talk.ts` (a conversa na tela: enviar, parar, decidir, reler, retomar) |
| adapters/outbound | `src/adapters/outbound/http-assistant-gateway.ts` (`/agent/v1`, contratos em `codigo/contratos/agent`), `canvas-photo-reducer.ts` (JPEG de até 2.048 px, sem metadados), `fake-assistant-gateway.ts` (só local, ADR-0067; `?state=` abre os estados do protótipo) |
| adapters/inbound | `src/adapters/inbound/ui/`: `AssistantPage.tsx`, `ConversationView.tsx`, `ConfirmationCard.tsx`, `DeviceAction.tsx` (botões do que só a pessoa faz), `ViewCardView.tsx`, `ConversationsPage.tsx`, `ActionsPage.tsx`; `labels.ts` traduz os ids do serviço em textos do catálogo |
| di | `src/di/assistant-dependencies.tsx` (a conversa vive no cache de consultas: sair e voltar à tela não a perde), `local-adapters.local.ts` e o gêmeo `.release.ts` |
| contrato do remote | `src/module.tsx` (exposto como `./Module`) |

Comandos: `pnpm --filter @mfp/web-app-assistant dev` (standalone em http://localhost:3109/app/assistant), `build`, `test`, `typecheck`. Arquitetura e regras: [`codigo/apps/web-app/README.md`](../../README.md).
