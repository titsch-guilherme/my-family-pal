---
id: LOG-2026-12-13-55
status: registro
atualizado: 2026-12-13
resumo: "Teste E2E manual do módulo 01 no web-app de dev, em duas rodadas: 12 fluxos passaram, 4 parciais e 4 falharam; bugs B1 a B10 (correção pedida no [prompt 004](../98-prompt/2026-12-13-004-corrigir-bugs-teste-modulo-01.md)); log trazido para a main em 2026-12-16"
---

# Teste E2E manual do módulo 01 no web-app de dev

Prompt: [`98-prompt/2026-12-13-003-teste-e2e-modulo-01-web-dev.md`](../../98-prompt/2026-12-13-003-teste-e2e-modulo-01-web-dev.md).

Resultado da primeira rodada (só a conta do Guilherme): 6 fluxos passaram, 7 parciais, 4 falharam, 3 não testados. Resultado final, com a segunda rodada usando a segunda conta do responsável: 12 passaram, 4 parciais, 4 falharam, nenhum sem teste. O backend real responde a todos os comandos e consultas usados.

## Segunda rodada (segunda conta do responsável)

A pedido do Guilherme, para ter uma segunda conta convidada:

- A segunda conta foi adicionada como usuário de teste da tela de consentimento OAuth do projeto GCP `my-family-pal-dev` (que estava em Testing com 0 usuários de teste).
- A segunda conta foi adicionada ao parâmetro SSM `/mfp/dev/auth/allowed-emails` (perfil `mfp-dev`, us-east-1), que passou de 3 para 4 e-mails. Sem isso o gatilho PreSignUp do Cognito recusa o cadastro.
- Os dois ficam para testes futuros. A segunda conta existe no dev, sem família, e não foi excluída: ela também é do Guilherme, então o AUTH-05 parou na confirmação.

Passaram com a segunda conta: AUTH-01 (com B8), FAMILIA-01, CONVITE-03 (aceite real com A3), FAMILIA-02 (com B9), FAMILIA-04, CONVITE-05 (com B10) e MEMBRO-03. A família do Guilherme ficou como antes; "Dependente QA2" foi removido e a família de teste da segunda conta foi excluída no aceite.

## Bugs

| Id | Gravidade | Bug | Onde |
|---|---|---|---|
| B1 | Alta | Menu Family leva ao Início depois do login (memória do destino guarda `/account/start`) | `codigo/apps/web-app/shell/src/layout/AppLayout.tsx`, `useDestinationMemory` antes de `isBarePath` |
| B2 | Alta | Link canônico `/invite/{token}` abre a landing com `dev.fakeAdapters` e sempre diz "indisponível" no dev | `codigo/infra/bin/env.ts:94` |
| B3 | Média | Atalhos do perfil do dependente recarregam a página, vão para `/goals` (macros e objetivos) e não filtram o dependente | `codigo/apps/web-app/modules/family/src/adapters/inbound/ui/MemberPage.tsx:544-550` |
| B4 | Média | Editar o próprio nome grava, mas lista, painel e diálogo continuam com o nome antigo | módulo family do web-app (cache do perfil próprio) |
| B5 | Baixa | Textos pt-BR na interface en-US: termos na tela de login e `closeLabel` "Fechar" do snackbar | `shell/src/auth/auth-pages.tsx:73`, `pacotes/ui-web/src/overlays.tsx:188` |
| B6 | Baixa | Banner de cookies reapareceu depois do login apesar do "Decline" (visto uma vez) | consentimento web |
| B8 | Média | Primeiro clique em "Accept and create account" grava (200) mas fica nos termos: o GetMyContext seguinte dá 404 (leitura ainda não atualizada); a nota "(PQ-051)" aparece ao usuário | tela de termos do shell do web-app |
| B9 | Média | Promovido, o outro adulto vê Admin na lista sem ações de admin até renovar o token; rebaixado, a lista continua dizendo Admin | papel no token e na leitura em cache do web-app |
| B10 | Média | Dependente com conta vinculada não tem Sign out, Delete account nem Leave no próprio perfil | `MemberPage.tsx`, caso próprio perfil + dependente |
| B7 | Conhecido | Recarregar a página exige novo login (refresh token em memória, PQ-062 aberta) | `03-arquitetura/02-por-componente/web-app` |

## Pendências

- AUTH-05 até o fim com uma conta descartável e A1 (convite expirado).
- Retestar B1, B2, B3, B8, B9 e B10 depois da correção.
