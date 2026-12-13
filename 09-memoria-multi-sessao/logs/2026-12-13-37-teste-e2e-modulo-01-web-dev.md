---
id: LOG-2026-12-13-37
status: registro
atualizado: 2026-12-13
---

# Teste E2E manual do módulo 01 no web-app de dev

Prompt: [`98-prompt/2026-12-13-002-teste-e2e-modulo-01-web-dev.md`](../../98-prompt/2026-12-13-002-teste-e2e-modulo-01-web-dev.md).

Resultado: 6 fluxos passaram, 7 parciais, 4 falharam, 3 não testados (precisam de uma segunda conta Google convidada). O backend real responde a todos os comandos e consultas usados.

## Bugs

| Id | Gravidade | Bug | Onde |
|---|---|---|---|
| B1 | Alta | Menu Family leva ao Início depois do login (memória do destino guarda `/account/start`) | `codigo/apps/web-app/shell/src/layout/AppLayout.tsx`, `useDestinationMemory` antes de `isBarePath` |
| B2 | Alta | Link canônico `/invite/{token}` abre a landing com `dev.fakeAdapters` e sempre diz "indisponível" no dev | `codigo/infra/bin/env.ts:94` |
| B3 | Média | Atalhos do perfil do dependente recarregam a página, vão para `/goals` (macros e objetivos) e não filtram o dependente | `codigo/apps/web-app/modules/family/src/adapters/inbound/ui/MemberPage.tsx:544-550` |
| B4 | Média | Editar o próprio nome grava, mas lista, painel e diálogo continuam com o nome antigo | módulo family do web-app (cache do perfil próprio) |
| B5 | Baixa | Textos pt-BR na interface en-US: termos na tela de login e `closeLabel` "Fechar" do snackbar | `shell/src/auth/auth-pages.tsx:73`, `pacotes/ui-web/src/overlays.tsx:188` |
| B6 | Baixa | Banner de cookies reapareceu depois do login apesar do "Decline" (visto uma vez) | consentimento web |
| B7 | Conhecido | Recarregar a página exige novo login (refresh token em memória, PQ-062 aberta) | `03-arquitetura/02-por-componente/web-app` |

## Pendências

- Testar com uma segunda conta convidada: AUTH-01, FAMILIA-01, CONVITE-03 (aceite real), CONVITE-05, MEMBRO-03.
- Retestar B1, B2 e B3 depois da correção.
